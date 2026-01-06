"use client";

import { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent } from "@/components/ui/card";
import { Users, GraduationCap, BookOpen, UserCog } from "lucide-react";
import { getAllUsers, User } from "@/services/userservice";
import { getClasses } from "@/services/classService";
import { ClassItemDetail } from "@/types/classes";

import { getClasses as getActivityLogs, ActivityLog } from "@/services/activityLog";

interface DashboardStats {
  totalUsers: number;
  totalStudents: number;
  totalLecturers: number;
  totalAdmins: number;
  totalClasses: number;
  activeUsers: number;
  inactiveUsers: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalStudents: 0,
    totalLecturers: 0,
    totalAdmins: 0,
    totalClasses: 0,
    activeUsers: 0,
    inactiveUsers: 0,
  });
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Lấy dữ liệu users
        const users: User[] = await getAllUsers();
        
        // Lấy dữ liệu classes
        const classes: ClassItemDetail[] = await getClasses();

        // Lấy dữ liệu activity logs
        const logs: ActivityLog[] = await getActivityLogs();
        // Lấy 15 logs gần nhất
        setActivityLogs(logs.slice(0, 15));

        // Tính toán thống kê
        const totalStudents = users.filter(u => u.role === "STUDENT").length;
        const totalLecturers = users.filter(u => u.role === "LECTURER").length;
        const totalAdmins = users.filter(u => u.role === "ADMIN").length;
        const activeUsers = users.filter(u => u.status === "ACTIVE").length;
        const inactiveUsers = users.filter(u => u.status === "INACTIVE").length;

        setStats({
          totalUsers: users.length,
          totalStudents,
          totalLecturers,
          totalAdmins,
          totalClasses: classes.length,
          activeUsers,
          inactiveUsers,
        });
      } catch (err) {
        console.error("❌ Load dashboard error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Dữ liệu biểu đồ tròn vai trò
  const roleData = [
    { name: "Students", value: stats.totalStudents, color: "#3b82f6" },
    { name: "Lecturers", value: stats.totalLecturers, color: "#8b5cf6" },
    { name: "Admins", value: stats.totalAdmins, color: "#f59e0b" },
  ];

  // Dữ liệu biểu đồ trạng thái
  const statusData = [
    { name: "Active", value: stats.activeUsers, color: "#22c55e" },
    { name: "Inactive", value: stats.inactiveUsers, color: "#ef4444" },
  ];

  // Dữ liệu biểu đồ cột
  const barData = [
    { name: "Students", count: stats.totalStudents },
    { name: "Lecturers", count: stats.totalLecturers },
    { name: "Admins", count: stats.totalAdmins },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-gray-500 text-lg">⏳ Đang tải dữ liệu...</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-green-700">Dashboard Tổng Quan</h1>
        <p className="text-gray-600 mt-1">Thống kê và báo cáo hệ thống</p>
      </div>

      {/* Cards Thống kê */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Tổng số người dùng */}
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">Tổng người dùng</p>
                <p className="text-3xl font-bold mt-2">{stats.totalUsers}</p>
              </div>
              <Users className="h-12 w-12 text-blue-100 opacity-80" />
            </div>
          </CardContent>
        </Card>

        {/* Sinh viên */}
        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-medium">Sinh viên</p>
                <p className="text-3xl font-bold mt-2">{stats.totalStudents}</p>
              </div>
              <GraduationCap className="h-12 w-12 text-green-100 opacity-80" />
            </div>
          </CardContent>
        </Card>

        {/* Giảng viên */}
        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium">Giảng viên</p>
                <p className="text-3xl font-bold mt-2">{stats.totalLecturers}</p>
              </div>
              <UserCog className="h-12 w-12 text-purple-100 opacity-80" />
            </div>
          </CardContent>
        </Card>

        {/* Tổng số lớp */}
        <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm font-medium">Tổng số lớp</p>
                <p className="text-3xl font-bold mt-2">{stats.totalClasses}</p>
              </div>
              <BookOpen className="h-12 w-12 text-orange-100 opacity-80" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Biểu đồ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Biểu đồ tròn - Phân bố vai trò */}
        <Card>
          <CardContent className="pt-6">
            <h2 className="font-bold text-lg mb-4 text-green-700">
              Phân bố theo vai trò
            </h2>
            <div className="flex justify-center">
              <PieChart width={400} height={300}>
                <Pie
                  data={roleData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ name, value, percent }) => 
                    `${name}: ${value} (${((percent ?? 0) * 100).toFixed(0)}%)`
                  }
                >
                  {roleData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </div>

            {/* Chú thích chi tiết */}
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between p-2 bg-blue-50 rounded">
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-blue-500"></div>
                  <span className="font-medium">Students</span>
                </span>
                <span className="font-bold text-blue-600">{stats.totalStudents}</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-purple-50 rounded">
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-purple-500"></div>
                  <span className="font-medium">Lecturers</span>
                </span>
                <span className="font-bold text-purple-600">{stats.totalLecturers}</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-orange-50 rounded">
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-orange-500"></div>
                  <span className="font-medium">Admins</span>
                </span>
                <span className="font-bold text-orange-600">{stats.totalAdmins}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Biểu đồ cột - So sánh số lượng */}
        <Card>
          <CardContent className="pt-6">
            <h2 className="font-bold text-lg mb-4 text-green-700">
              So sánh số lượng người dùng
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#22c55e" name="Số lượng" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>

            {/* Thống kê trạng thái */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                <p className="text-sm text-green-600 font-medium">Đang hoạt động</p>
                <p className="text-2xl font-bold text-green-700 mt-1">
                  {stats.activeUsers}
                </p>
              </div>
              <div className="p-3 bg-red-50 rounded-lg border border-red-200">
                <p className="text-sm text-red-600 font-medium">Ngừng hoạt động</p>
                <p className="text-2xl font-bold text-red-700 mt-1">
                  {stats.inactiveUsers}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Biểu đồ tròn trạng thái người dùng */}
      <Card>
        <CardContent className="pt-6">
          <h2 className="font-bold text-lg mb-4 text-green-700">
            Trạng thái người dùng
          </h2>
          <div className="flex justify-center">
            <PieChart width={500} height={300}>
              <Pie
                data={statusData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={110}
                label={({ name, value, percent }) => 
                  `${name}: ${value} (${((percent ?? 0) * 100).toFixed(1)}%)`
                }
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </div>
        </CardContent>
      </Card>

      {/* Thống kê tổng quan */}
      <Card>
        <CardContent className="pt-6">
          <h2 className="font-bold text-lg mb-4 text-green-700">
            Tóm tắt hệ thống
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Tỷ lệ kích hoạt</p>
              <p className="text-2xl font-bold text-gray-800">
                {stats.totalUsers > 0 
                  ? ((stats.activeUsers / stats.totalUsers) * 100).toFixed(1)
                  : 0}%
              </p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Trung bình lớp/Giảng viên</p>
              <p className="text-2xl font-bold text-gray-800">
                {stats.totalLecturers > 0 
                  ? (stats.totalClasses / stats.totalLecturers).toFixed(1)
                  : 0}
              </p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Tỷ lệ Sinh viên/Giảng viên</p>
              <p className="text-2xl font-bold text-gray-800">
                {stats.totalLecturers > 0 
                  ? (stats.totalStudents / stats.totalLecturers).toFixed(1)
                  : 0} : 1
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Activity Logs gần nhất */}
      <Card>
        <CardContent className="pt-6">
          <h2 className="font-bold text-lg mb-4 text-green-700">
            📋 Hoạt động gần đây (15 logs mới nhất)
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b font-semibold text-gray-700">
                  <th className="text-left p-3">Thời gian</th>
                  <th className="text-left p-3">Người thực hiện</th>
                  <th className="text-left p-3">Hành động</th>
                  <th className="text-left p-3">Bảng</th>
                  <th className="text-left p-3">Mô tả</th>
                </tr>
              </thead>
              <tbody>
                {activityLogs.length > 0 ? (
                  activityLogs.map((log) => (
                    <tr key={log.id} className="border-b hover:bg-gray-50">
                      <td className="p-3 text-gray-600">
                        {new Date(log.createdAt).toLocaleString('vi-VN', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="p-3 font-medium">{log.fullName}</td>
                      <td className="p-3">
                        <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                          log.actionType === 'CREATE' 
                            ? 'bg-green-100 text-green-700'
                            : log.actionType === 'UPDATE'
                            ? 'bg-blue-100 text-blue-700'
                            : log.actionType === 'DELETE'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {log.actionType}
                        </span>
                      </td>
                      <td className="p-3">
                        <span className="inline-block bg-purple-100 text-purple-700 px-2 py-1 rounded text-xs font-medium">
                          {log.targetTable}
                        </span>
                      </td>
                      <td className="p-3 text-gray-600">{log.description}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-gray-500">
                      Chưa có hoạt động nào
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}