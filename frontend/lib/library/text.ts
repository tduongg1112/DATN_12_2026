import type { Tone } from "@/components/ds/status-tag"
import type { Localized } from "@/lib/i18n/locale"
import type { PathogenGroup, Severity } from "@/lib/types/domain"

/**
 * Chữ giao diện của feature `disease_library` (design_system/screens/disease_library.md).
 * Câu lấy từ specs được chép nguyên văn; câu đánh dấu ✎ do Claude soạn, Dương duyệt
 * 22/11 (OQ-38).
 * Mỗi bộ chữ có hai bản `vi`, `en` cùng kiểu (feature `i18n`, TD-40); component lấy bằng
 * `useText(...)`. Bản tiếng Anh theo DS 9.1 (sentence case), Claude dịch (OQ-80), chờ Dương
 * duyệt.
 */

const libraryVi = {
  SECTION_TITLE: "Bệnh cây hay gặp",
  SEE_ALL: "Xem tất cả",
  TRENDING: "Đang phổ biến",
  ALL_CROPS: "Tất cả",
  /** BR-11 */
  NO_MATCH: "Không tìm thấy bệnh phù hợp",
  /** BR-11 (gợi ý) */
  DIAGNOSE_BY_IMAGE: "Chẩn đoán bằng hình ảnh",
  /** BR-09 */
  DIAGNOSE_YOUR_PLANT: "Chẩn đoán cây của bạn",
  /** BR-06 */
  DISCLAIMER: "Nội dung chỉ mang tính tham khảo.",
  /** OQ-29 (câu dự phòng của backend) */
  NOT_FOUND: "Không tìm thấy dữ liệu",
  /** ✎ */
  DETAIL_TITLE: "Thông tin bệnh",
  /** ✎ */
  SEARCH_LABEL: "Tìm theo tên bệnh",
  /** ✎ */
  CLEAR_SEARCH: "Xoá nội dung tìm kiếm",
  /** ✎ */
  LOAD_MORE: "Xem thêm",
  CROP_FILTER_LABEL: "Lọc theo loại cây",
  /** Chữ của chip sổ lọc loại cây (DS2-19, Dương đặt 27/11) */
  CHOOSE_CROP: "Chọn loại cây",
  /** Chữ cho trình đọc màn hình của khung chờ (DS 7.15). */
  LOADING: "Đang tải",
  /** OQ-38: nút ảnh nhỏ không có chú thích ảnh thì đọc "<tên bệnh> – ảnh n". */
  IMAGE_LABEL: (name: string, n: number) => `${name} – ảnh ${n}`,
}

const libraryEn: typeof libraryVi = {
  SECTION_TITLE: "Common plant diseases",
  SEE_ALL: "View all",
  TRENDING: "Trending",
  ALL_CROPS: "All",
  NO_MATCH: "No matching diseases found",
  DIAGNOSE_BY_IMAGE: "Diagnose with a photo",
  DIAGNOSE_YOUR_PLANT: "Diagnose your plant",
  DISCLAIMER: "This content is for reference only.",
  /** Cùng câu tiếng Anh với backend (`NOT_FOUND`). */
  NOT_FOUND: "Not found",
  DETAIL_TITLE: "Disease details",
  SEARCH_LABEL: "Search by disease name",
  CLEAR_SEARCH: "Clear search",
  LOAD_MORE: "Load more",
  CROP_FILTER_LABEL: "Filter by crop",
  CHOOSE_CROP: "Select crop",
  LOADING: "Loading",
  IMAGE_LABEL: (name, n) => `${name} – photo ${n}`,
}

export const LIBRARY_TEXT = { vi: libraryVi, en: libraryEn }

/** Đơn vị đi sau một số; nhận số để bản tiếng Anh chọn số ít, số nhiều. */
type CountUnit = (n: number) => string
/** Đơn vị không đổi theo số (tiếng Việt). */
const sameUnit =
  (unit: string): CountUnit =>
  () =>
    unit

/**
 * Chữ trang chủ hướng A (DS2-21, Dương đổi sang A ngày 1/12; hình `01-trang-chu-huong-A.png`;
 * specs US-05, BR-12, BR-13, BR-15). Câu ✎ do Claude soạn (review v2.1 mục 7, phần hướng A),
 * Dương duyệt khi chọn hướng A. Bỏ câu "Bạn đang trồng cây gì?" và hàng chip loại cây (Dương
 * 1/12); không có thẻ "Ví dụ kết quả".
 */
const homeVi = {
  /** Tiêu đề tab trình duyệt (tên mục "Trang chủ" ở sidebar). */
  PAGE_TITLE: "Trang chủ",
  /** ✎ tag nổi bật đầu hero */
  HERO_TAG: "Nhận diện bệnh qua ảnh lá",
  /** ✎ câu chính của hero (`h2`; `h1` là tiêu đề trang "Trang chủ", v4) */
  HERO_TITLE: "Chẩn đoán bệnh cây từ một tấm ảnh lá",
  /** ✎ */
  HERO_DESCRIPTION:
    "Chọn loại cây, chụp hoặc tải ảnh lá có dấu hiệu bệnh. Hệ thống nhận diện bệnh, cho biết độ tin cậy và gợi ý hướng xử lý.",
  /** ✎ nút chính */
  DIAGNOSE_NOW: "Chẩn đoán ngay",
  /** ✎ nút phụ (tên chuyên mục đã có) */
  SEE_LIBRARY: "Xem bệnh cây hay gặp",
  /**
   * ✎ dòng số liệu, tách số và đơn vị (v4, Figma U1: số lớn `type-figure`, đơn vị nhỏ bên cạnh;
   * cùng nghĩa câu cũ "7 loại cây"): số loại cây đang hiển thị (L1). Số định dạng qua
   * `formatCount` ở nơi dùng; đơn vị nhận số để bản tiếng Anh chọn số ít, số nhiều.
   */
  STAT_CROPS_UNIT: sameUnit("loại cây"),
  /** ✎ như trên ("26 bệnh trong thư viện"): số bệnh công khai (`total` của L2) */
  STAT_DISEASES_UNIT: sameUnit("bệnh trong thư viện"),
  /** ✎ nhãn nổi trên ảnh hero */
  STAT_CONFIDENCE: "Kết quả kèm độ tin cậy",
  /** ✎ khối 3 bước, luôn hiện (BR-13) */
  HOW_TITLE: "Cách hoạt động",
  /** ✎ */
  HOW_STEPS: [
    {
      title: "Chọn loại cây",
      description: "Chọn đúng loại cây giúp kết quả chính xác hơn.",
    },
    {
      title: "Chụp hoặc tải ảnh lá",
      description: "Một lá rõ nét, đủ sáng, trên nền đơn giản.",
    },
    {
      title: "Nhận kết quả và hướng xử lý",
      description: "Lưu vào cây trồng của tôi để theo dõi tiếp.",
    },
  ],
}

const homeEn: typeof homeVi = {
  PAGE_TITLE: "Home",
  HERO_TAG: "Disease detection from leaf photos",
  HERO_TITLE: "Diagnose plant diseases from a single leaf photo",
  HERO_DESCRIPTION:
    "Choose a crop, then take or upload a photo of a leaf with signs of disease. The system identifies the disease, shows its confidence, and suggests treatment.",
  DIAGNOSE_NOW: "Diagnose now",
  SEE_LIBRARY: "View common plant diseases",
  STAT_CROPS_UNIT: (n) => (n === 1 ? "crop" : "crops"),
  STAT_DISEASES_UNIT: (n) =>
    n === 1 ? "disease in the library" : "diseases in the library",
  STAT_CONFIDENCE: "Results with confidence",
  HOW_TITLE: "How it works",
  HOW_STEPS: [
    {
      title: "Choose a crop",
      description: "Choosing the right crop makes results more accurate.",
    },
    {
      title: "Take or upload a leaf photo",
      description: "One clear, well-lit leaf on a plain background.",
    },
    {
      title: "Get the result and treatment",
      description: "Save to my plants to keep tracking it.",
    },
  ],
}

export const HOME_TEXT = { vi: homeVi, en: homeEn }

/** Tiêu đề các mục của trang chi tiết (BR-06). */
const detailSectionsVi = {
  PATHOGEN: "Tác nhân gây bệnh",
  CROP: "Loại cây",
  PATHOGEN_GROUP: "Nhóm tác nhân",
  SEVERITY: "Mức độ nguy hại",
  SYMPTOMS: "Triệu chứng nhận biết",
  CAUSES: "Nguyên nhân và điều kiện phát sinh",
  PREVENTION: "Biện pháp phòng ngừa",
  TREATMENT: "Biện pháp xử lý",
  RELATED: "Các bệnh liên quan",
}

const detailSectionsEn: typeof detailSectionsVi = {
  PATHOGEN: "Pathogen",
  CROP: "Crop",
  PATHOGEN_GROUP: "Pathogen group",
  SEVERITY: "Severity",
  SYMPTOMS: "Symptoms",
  CAUSES: "Causes and conditions",
  PREVENTION: "Prevention",
  TREATMENT: "Treatment",
  RELATED: "Related diseases",
}

export const DETAIL_SECTIONS = { vi: detailSectionsVi, en: detailSectionsEn }

/** Nhóm tác nhân (data_model mục 1). */
export const PATHOGEN_GROUP_LABEL: Localized<Record<PathogenGroup, string>> = {
  vi: {
    FUNGUS: "Nấm",
    BACTERIA: "Vi khuẩn",
    VIRUS: "Virus",
    PEST: "Côn trùng, nhện hại",
    PHYSIOLOGICAL: "Sinh lý",
    OOMYCETE: "Nấm noãn",
    NEMATODE: "Tuyến trùng",
  },
  en: {
    FUNGUS: "Fungus",
    BACTERIA: "Bacteria",
    VIRUS: "Virus",
    PEST: "Insects and mites",
    PHYSIOLOGICAL: "Physiological",
    OOMYCETE: "Oomycete",
    NEMATODE: "Nematode",
  },
}

/**
 * Mức độ nguy hại bằng cả màu lẫn chữ (specs mục 5). Chữ và tông ✎ (OQ-38); tên tone theo
 * DS 2.4, giữ ánh xạ đã duyệt (DS2-07). Tone giống nhau ở hai bản.
 */
export const SEVERITY_DISPLAY: Localized<
  Record<Severity, { label: string; tone: Tone }>
> = {
  vi: {
    LOW: { label: "Nguy hại thấp", tone: "info" },
    MEDIUM: { label: "Nguy hại trung bình", tone: "warning" },
    HIGH: { label: "Nguy hại cao", tone: "danger" },
  },
  en: {
    LOW: { label: "Low severity", tone: "info" },
    MEDIUM: { label: "Medium severity", tone: "warning" },
    HIGH: { label: "High severity", tone: "danger" },
  },
}

/** Trang chủ 4 thẻ (P6, đổi OQ-37 từ 6, BR-15); "Xem tất cả" 20 thẻ mỗi trang (OQ-37). */
export const HOME_CARD_COUNT = 4
export const LIBRARY_PAGE_SIZE = 20
