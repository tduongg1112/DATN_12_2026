"""Kiến trúc PlantXMamba, dựng lại từ checkpoint của nhóm AI (TD-36, 26/11/2026).

Nhóm AI chỉ giao trọng số (`model_best.pt`: `model_state`, `config`, `class_names`), không giao mã.
Các điểm chắc chắn:
- Tên và kích thước mọi tham số khớp `load_state_dict(strict=True)`.
- Phần Mamba theo thư viện mamba.py (mambapy): `ResidualBlock` = `x + mixer(RMSNorm(x))`,
  `Mamba` chỉ là chồng `layers`, không có norm cuối. Bài báo: 121 mảnh 5×5, 4 khối Mamba nối tiếp,
  pooling 1D rồi lớp fully-connected.
Các điểm chọn bằng thực nghiệm (biến thể "V0", `docs/ai_real_data_plan.md` mục 9):
- trải mảnh bằng `F.unfold` (thứ tự kênh, hàng, cột), không có residual giữa các khối,
  `head.norm` đặt SAU backbone của từng khối, pooling trung bình rồi mới LayerNorm cuối.
- Trên 162 ảnh PlantVillage (6 cây, mọi lớp), V0 đúng 158/162 (97,5%), log-loss thấp nhất trong
  16 biến thể; các biến thể khác lệch xác suất tới 0,24–0,92.
CHƯA được nhóm AI xác nhận bằng ảnh vàng: khi có, chạy `tests/test_golden.py`.
Dropout (0.1) không ảnh hưởng khi suy luận (`eval()`), nên không khai báo.
"""

from __future__ import annotations

import math

import torch
import torch.nn as nn
import torch.nn.functional as F


class RMSNorm(nn.Module):
    def __init__(self, d_model: int, eps: float = 1e-5) -> None:
        super().__init__()
        self.eps = eps
        self.weight = nn.Parameter(torch.ones(d_model))

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return x * torch.rsqrt(x.pow(2).mean(-1, keepdim=True) + self.eps) * self.weight


class MambaMixer(nn.Module):
    """Khối selective SSM của mamba.py; quét tuần tự (chuỗi chỉ 121 phần tử nên đủ nhanh trên CPU)."""

    def __init__(self, d_model: int, d_state: int, d_conv: int, expand: int) -> None:
        super().__init__()
        d_inner = expand * d_model
        self.dt_rank = math.ceil(d_model / 16)
        self.d_state = d_state
        self.in_proj = nn.Linear(d_model, 2 * d_inner, bias=False)
        self.conv1d = nn.Conv1d(
            d_inner, d_inner, kernel_size=d_conv, groups=d_inner, padding=d_conv - 1, bias=True
        )
        self.x_proj = nn.Linear(d_inner, self.dt_rank + 2 * d_state, bias=False)
        self.dt_proj = nn.Linear(self.dt_rank, d_inner, bias=True)
        self.A_log = nn.Parameter(torch.zeros(d_inner, d_state))
        self.D = nn.Parameter(torch.ones(d_inner))
        self.out_proj = nn.Linear(d_inner, d_model, bias=False)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        length = x.shape[1]
        x, z = self.in_proj(x).chunk(2, dim=-1)
        x = self.conv1d(x.transpose(1, 2))[:, :, :length].transpose(1, 2)
        x = F.silu(x)
        y = self._ssm(x)
        return self.out_proj(y * F.silu(z))

    def _ssm(self, x: torch.Tensor) -> torch.Tensor:
        a = -torch.exp(self.A_log.float())  # (ED, N)
        delta, b, c = torch.split(self.x_proj(x), [self.dt_rank, self.d_state, self.d_state], dim=-1)
        delta = F.softplus(self.dt_proj(delta))  # (B, L, ED)
        delta_a = torch.exp(delta.unsqueeze(-1) * a)  # (B, L, ED, N)
        bx = delta.unsqueeze(-1) * b.unsqueeze(2) * x.unsqueeze(-1)  # (B, L, ED, N)
        h = torch.zeros(x.shape[0], x.shape[2], self.d_state, dtype=x.dtype, device=x.device)
        ys = []
        for t in range(x.shape[1]):
            h = delta_a[:, t] * h + bx[:, t]
            ys.append(torch.einsum("bdn,bn->bd", h, c[:, t]))
        return torch.stack(ys, dim=1) + self.D * x


class ResidualBlock(nn.Module):
    def __init__(self, cfg: dict) -> None:
        super().__init__()
        self.mixer = MambaMixer(cfg["d_model"], cfg["d_state"], cfg["d_conv"], cfg["expand"])
        self.norm = RMSNorm(cfg["d_model"])

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.mixer(self.norm(x)) + x


class MambaBackbone(nn.Module):
    def __init__(self, cfg: dict) -> None:
        super().__init__()
        self.layers = nn.ModuleList([ResidualBlock(cfg) for _ in range(cfg["n_layers"])])

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        for layer in self.layers:
            x = layer(x)
        return x


class MambaHead(nn.Module):
    def __init__(self, d_model: int) -> None:
        super().__init__()
        self.norm = nn.LayerNorm(d_model)


class MambaStage(nn.Module):
    """Một "khối Mamba" của PlantXMamba: backbone mamba.py rồi LayerNorm (`head.norm`)."""

    def __init__(self, cfg: dict) -> None:
        super().__init__()
        self.backbone = MambaBackbone(cfg)
        self.head = MambaHead(cfg["d_model"])

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.head.norm(self.backbone(x))


class PatchEmbed(nn.Module):
    def __init__(self, in_dim: int, d_model: int) -> None:
        super().__init__()
        self.proj = nn.Linear(in_dim, d_model)


def vgg16_first_two_blocks() -> nn.Sequential:
    """Giống `torchvision.models.vgg16().features[:10]`: 224×224×3 → 56×56×128."""
    return nn.Sequential(
        nn.Conv2d(3, 64, 3, padding=1), nn.ReLU(inplace=True),
        nn.Conv2d(64, 64, 3, padding=1), nn.ReLU(inplace=True),
        nn.MaxPool2d(2, 2),
        nn.Conv2d(64, 128, 3, padding=1), nn.ReLU(inplace=True),
        nn.Conv2d(128, 128, 3, padding=1), nn.ReLU(inplace=True),
        nn.MaxPool2d(2, 2),
    )


class PlantXMamba(nn.Module):
    def __init__(self, cfg: dict, num_classes: int) -> None:
        super().__init__()
        self.patch_size = cfg["patch_size"]
        self.vgg_block = vgg16_first_two_blocks()
        self.patch_embed = PatchEmbed(128 * self.patch_size**2, cfg["d_model"])
        self.mamba = nn.ModuleList([MambaStage(cfg) for _ in range(cfg["num_blocks"])])
        self.norm = nn.LayerNorm(cfg["d_model"])
        self.classifier = nn.Linear(cfg["d_model"], num_classes)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        features = self.vgg_block(x)  # (B, 128, 56, 56)
        tokens = F.unfold(features, kernel_size=self.patch_size, stride=self.patch_size)
        x = self.patch_embed.proj(tokens.transpose(1, 2))  # (B, 121, d_model)
        for stage in self.mamba:
            x = stage(x)
        return self.classifier(self.norm(x.mean(dim=1)))
