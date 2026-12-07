import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function ReportsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Trích xuất báo cáo</CardTitle>
        <CardDescription>
          Báo cáo thống kê tổng hợp theo đơn vị, hợp đồng, trình độ và chốt sổ
          hàng tháng sẽ được triển khai ở giai đoạn tiếp theo.
        </CardDescription>
      </CardHeader>
    </Card>
  );
}
