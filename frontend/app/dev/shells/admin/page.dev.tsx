import { Kpi } from "@/components/ds/kpi"
import { AdminPageShell } from "@/components/layout/page-shells"
import { Card } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const ROWS = [
  ["Bệnh mốc sương", "Cà chua", 312],
  ["Bệnh gỉ sắt", "Ngô", 208],
  ["Bệnh đạo ôn", "Lúa", 97],
] as const

/** Khung khu quản trị không qua RequireAuth, chỉ để xem bố cục khi dev. */
export default function AdminShellPreview() {
  return (
    <AdminPageShell title="Dashboard">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        <Card>
          <Kpi label="Số lượt chẩn đoán" value="1.284" unit="lượt" />
        </Card>
        <Card>
          <Kpi label="Người dùng mới" value="42" unit="người" />
        </Card>
        <Card>
          <Kpi label="Tỷ lệ chưa xác định" value="8%" />
        </Card>
        <Card>
          <Kpi label="Bệnh công khai" value="18" unit="bệnh" />
        </Card>
      </div>
      <div className="mt-4 lg:mt-6">
        <Table>
          <TableCaption>Bệnh gặp nhiều nhất</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Bệnh</TableHead>
              <TableHead>Loại cây</TableHead>
              <TableHead className="text-right">Số lượt</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ROWS.map(([name, crop, count]) => (
              <TableRow key={name}>
                <TableCell>{name}</TableCell>
                <TableCell className="text-fg-subtle">{crop}</TableCell>
                <TableCell className="text-right tabular-nums">{count}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </AdminPageShell>
  )
}
