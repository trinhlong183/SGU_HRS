import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function ExcelSyncPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Đồng bộ Excel</CardTitle>
        <CardDescription>
          Tính năng xuất Excel tùy chọn cột động và nhập lại an toàn có Diff
          Preview &amp; Rollback sẽ được triển khai ở giai đoạn tiếp theo.
        </CardDescription>
      </CardHeader>
    </Card>
  );
}
