import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function MasterDataPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Danh mục dùng chung</CardTitle>
        <CardDescription>
          Quản lý cây đơn vị, vị trí việc làm, chức danh nghề nghiệp và ngành
          đào tạo sẽ được triển khai ở giai đoạn tiếp theo.
        </CardDescription>
      </CardHeader>
    </Card>
  );
}
