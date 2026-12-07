"use client";

import {
  FileBarChart,
  FileSpreadsheet,
  FolderTree,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/contexts/auth-context";

const SUMMARY_CARDS = [
  {
    title: "Hồ sơ nhân sự",
    description: "Quản lý hồ sơ viên chức, hợp đồng, bổ nhiệm và bằng cấp",
    icon: Users,
    status: "Sẵn sàng ở MVP tiếp theo",
  },
  {
    title: "Danh mục dùng chung",
    description: "Cơ cấu đơn vị, vị trí việc làm, chức danh nghề nghiệp",
    icon: FolderTree,
    status: "Đã khởi tạo dữ liệu gốc",
  },
  {
    title: "Trích xuất báo cáo",
    description: "Thống kê tổng hợp theo đơn vị, ngạch, trình độ, giới tính",
    icon: FileBarChart,
    status: "Sẵn sàng ở MVP tiếp theo",
  },
  {
    title: "Đồng bộ Excel",
    description: "Xuất cột động và nhập lại an toàn có Diff Preview",
    icon: FileSpreadsheet,
    status: "Sẵn sàng ở MVP tiếp theo",
  },
];

export default function OverviewPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 text-primary">
            <ShieldCheck className="size-5" />
            <CardTitle>Xin chào, {user?.fullName}</CardTitle>
          </div>
          <CardDescription>
            Bạn đang đăng nhập với tài khoản <strong>@{user?.username}</strong>{" "}
            (Quyền: <strong>{user?.role}</strong>). Phiên xác thực được bảo vệ
            bằng JWT Access Token và HttpOnly Refresh Cookie.
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {SUMMARY_CARDS.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {item.title}
                </CardTitle>
                <Icon className="size-4 text-primary" />
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">
                  {item.description}
                </p>
                <p className="mt-3 text-xs font-medium text-primary">
                  {item.status}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
