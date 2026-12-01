import { Kpi } from "@/components/ds/kpi"
import { AdminPageShell } from "@/components/layout/page-shells"
import { Card } from "@/components/ui/card"
import {
  defineTableColumns,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableColumnHeads,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const ROWS = [
  ["Bệnh mốc sương", "Cà chua", 312],
  ["Bệnh gỉ sắt", "Ngô", 208],
  ["Bệnh đạo ôn", "Lúa", 97],
] as const

/** Căn cột khai báo một lần cho tiêu đề và ô (DS 7.10 bản 2.1, DS2-27): số đếm căn giữa. */
const COLUMNS = defineTableColumns([
  { key: "name", header: "Bệnh", align: "left" },
  { key: "crop", header: "Loại cây", align: "left" },
  { key: "count", header: "Số lượt", align: "center" },
])
const COL = COLUMNS.byKey

/** Khung khu quản trị không qua RequireAuth, chỉ để xem bố cục khi dev. */
export default function AdminShellPreview() {
  return (
    <AdminPageShell
      title="Dashboard"
      breadcrumb={[
        { label: "Quản trị", href: "/dev/shells/admin" },
        { label: "Dashboard" },
      ]}
    >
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
            <TableColumnHeads columns={COLUMNS.list} />
          </TableHeader>
          <TableBody>
            {ROWS.map(([name, crop, count]) => (
              <TableRow key={name}>
                <TableCell align={COL.name.align}>{name}</TableCell>
                <TableCell align={COL.crop.align} className="text-fg-subtle">
                  {crop}
                </TableCell>
                <TableCell align={COL.count.align} className="tabular-nums">
                  {count}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </AdminPageShell>
  )
}
