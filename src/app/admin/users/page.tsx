"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus, Edit3, Trash2, MoreVertical, Eye, Power, PowerOff, GraduationCap, BookOpen, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { useForm } from "react-hook-form";

import {
  getAllUsers,
  activateUser,
  deactivateUser,
  createUser,
  updateUser,
  deleteUser,
  User,
  CreateUserData,
  UpdateUserData,
} from "@/services/userservice";
import * as infoService from "@/services/infoService";

export default function UserManagementPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | User["role"]>("ALL");
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  
  // Phân trang
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;
  
  // Modal xem thông tin bổ sung
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
  const [selectedUserInfo, setSelectedUserInfo] = useState<{
    user: User;
    studentInfo?: infoService.StudentDto | null;
    teacherInfo?: infoService.TeacherDto | null;
    loading: boolean;
  } | null>(null);

  const form = useForm();

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await getAllUsers();
      setUsers(data);
    } catch (err) {
      console.error("❌ Could not load users", err);
      toast.error("Không tải được danh sách người dùng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // 🔎 FILTER
  const filtered = (users ?? []).filter((u) => {
    const matchRole = roleFilter === "ALL" || u.role === roleFilter;
    const name = (u.fullName ?? "").toLowerCase();
    const mail = (u.email ?? "").toLowerCase();
    const keyword = search.toLowerCase();
    const matchSearch = name.includes(keyword) || mail.includes(keyword);
    return matchRole && matchSearch;
  });

  // Tính toán phân trang
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentUsers = filtered.slice(startIndex, endIndex);

  const goToPage = (page: number) => {
    setCurrentPage(page);
  };

  // Reset về trang 1 khi filter thay đổi
  useEffect(() => {
    setCurrentPage(1);
  }, [search, roleFilter]);

  // 👁️ XEM THÔNG TIN BỔ SUNG
  const viewUserInfo = async (u: User) => {
    setSelectedUserInfo({
      user: u,
      studentInfo: null,
      teacherInfo: null,
      loading: true,
    });
    setIsInfoModalOpen(true);

    try {
      let studentInfo = null;
      let teacherInfo = null;

      if (u.role === "STUDENT") {
        try {
          studentInfo = await infoService.getStudentByUserId(u.id);
        } catch (error) {
          console.log("No student info found");
        }
      } else if (u.role === "LECTURER") {
        try {
          teacherInfo = await infoService.getTeacherByUserId(u.id);
        } catch (error) {
          console.log("No teacher info found");
        }
      }

      setSelectedUserInfo({
        user: u,
        studentInfo,
        teacherInfo,
        loading: false,
      });
    } catch (error) {
      console.error("Error loading user info:", error);
      setSelectedUserInfo((prev) => prev ? { ...prev, loading: false } : null);
    }
  };
  
  // 🔁 TOGGLE STATUS
  const toggleStatus = async (u: User) => {
    try {
      if (u.status === "ACTIVE") {
        await deactivateUser(u.id);
        toast.success("Đã vô hiệu hóa người dùng");
      } else {
        await activateUser(u.id);
        toast.success("Đã kích hoạt người dùng");
      }
      await loadUsers();
    } catch (err) {
      console.error("❌ Toggle status failed", err);
      toast.error("Không thể thay đổi trạng thái");
    }
  };

  // ➕ OPEN CREATE MODAL
  const openCreate = () => {
    setEditingUser(null);
    form.reset({
      email: "",
      password: "",
      fullName: "",
      role: "STUDENT",
    });
    setIsModalOpen(true);
  };

  // ✏️ OPEN EDIT MODAL
  const openEdit = (u: User) => {
    setEditingUser(u);
    form.reset({
      email: u.email,
      password: "",
      fullName: u.fullName,
      role: u.role,
    });
    setIsModalOpen(true);
  };

  // 💾 SAVE (CREATE OR UPDATE)
  const onSubmit = async (data: any) => {
    try {
      if (editingUser) {
        // UPDATE
        const updateData: UpdateUserData = {
          email: data.email,
          fullName: data.fullName,
          role: data.role,
        };
        if (data.password) {
          updateData.password = data.password;
        }
        await updateUser(editingUser.id, updateData);
        toast.success("Cập nhật người dùng thành công");
      } else {
        // CREATE
        if (!data.password) {
          toast.error("Vui lòng nhập mật khẩu");
          return;
        }
        const createData: CreateUserData = {
          email: data.email,
          password: data.password,
          fullName: data.fullName,
          role: data.role,
        };
        await createUser(createData);
        toast.success("Tạo người dùng thành công");
      }
      setIsModalOpen(false);
      await loadUsers();
      form.reset();
    } catch (err: any) {
      console.error("❌ Save failed", err);
      const messages = err.response?.data?.messages || [];
      const errorMsg = messages.length > 0 
        ? messages.join("\n") 
        : (err.response?.data?.error || err.message || "Không thể lưu người dùng");
      toast.error(errorMsg);
    }
  };

  // 🗑️ DELETE
  const onDelete = async (u: User) => {
    const result = await Swal.fire({
      title: "Xóa người dùng?",
      text: `Bạn có chắc muốn xóa "${u.fullName}"? Hành động này không thể hoàn tác.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Xóa",
      cancelButtonText: "Hủy",
      confirmButtonColor: "#dc2626",
    });

    if (!result.isConfirmed) return;

    try {
      await deleteUser(u.id);
      toast.success("Đã xóa người dùng");
      await loadUsers();
    } catch (err) {
      console.error("❌ Delete failed", err);
      toast.error("Không thể xóa người dùng");
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-green-700">
          Quản lý người dùng
        </h1>
        <Button className="bg-green-600 hover:bg-green-700" onClick={openCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Thêm người dùng
        </Button>
      </div>

      {/* FILTER BAR */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-3">
            <Input
              className="md:w-1/3"
              placeholder="🔍 Tìm tên hoặc email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Select value={roleFilter} onValueChange={(v: any) => setRoleFilter(v)}>
              <SelectTrigger className="md:w-48">
                <SelectValue placeholder="Lọc theo vai trò" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tất cả</SelectItem>
                <SelectItem value="ADMIN">Admin</SelectItem>
                <SelectItem value="LECTURER">Lecturer</SelectItem>
                <SelectItem value="STUDENT">Student</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* TABLE */}
      <Card>
        <CardContent className="pt-6">
          {loading ? (
            <p className="text-center text-gray-500">⏳ Đang tải dữ liệu...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b font-semibold text-green-700">
                    <th className="text-left p-3">Họ tên</th>
                    <th className="text-left p-3">Email</th>
                    <th className="text-left p-3">Vai trò</th>
                    <th className="text-left p-3">Trạng thái</th>
                    <th className="text-right p-3">Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {currentUsers.map((u) => (
                    <tr key={u.id} className="border-b hover:bg-gray-50">
                      <td className="p-3 font-medium">{u.fullName}</td>
                      <td className="p-3 text-gray-600">{u.email}</td>
                      <td className="p-3">
                        <span className="inline-block bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-medium">
                          {u.role}
                        </span>
                      </td>
                      <td className="p-3">
                        {u.status === "ACTIVE" ? (
                          <span className="inline-block bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-medium">
                            ACTIVE
                          </span>
                        ) : (
                          <span className="inline-block bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-medium">
                            INACTIVE
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem onClick={() => viewUserInfo(u)}>
                              <Eye className="mr-2 h-4 w-4" />
                              Xem thông tin thêm
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => openEdit(u)}>
                              <Edit3 className="mr-2 h-4 w-4" />
                              Chỉnh sửa
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => toggleStatus(u)}>
                              {u.status === "ACTIVE" ? (
                                <>
                                  <PowerOff className="mr-2 h-4 w-4" />
                                  Vô hiệu hóa
                                </>
                              ) : (
                                <>
                                  <Power className="mr-2 h-4 w-4" />
                                  Kích hoạt
                                </>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => onDelete(u)}
                              className="text-red-600 focus:text-red-600"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Xóa
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* PHÂN TRANG */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <Button
              key={page}
              variant={currentPage === page ? "default" : "outline"}
              size="sm"
              onClick={() => goToPage(page)}
              className={currentPage === page ? "bg-green-600 hover:bg-green-700" : ""}
            >
              {page}
            </Button>
          ))}

          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* MODAL CHỈNH SỬA/TẠO MỚI */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingUser ? "Chỉnh sửa người dùng" : "Tạo người dùng mới"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>Họ tên *</Label>
              <Input
                {...form.register("fullName", { required: true })}
                placeholder="Nhập họ tên"
              />
            </div>

            <div>
              <Label>Email *</Label>
              <Input
                type="email"
                {...form.register("email", { required: true })}
                placeholder="Nhập email"
              />
            </div>

            <div>
              <Label>
                Mật khẩu {editingUser && "(để trống nếu không đổi)"}
              </Label>
              <Input
                type="password"
                {...form.register("password")}
                placeholder={editingUser ? "Nhập mật khẩu mới" : "Ví dụ: Aa12345678"}
              />
              <p className="text-xs text-gray-500 mt-1">
                Mật khẩu phải có ít nhất 1 chữ hoa, 1 chữ thường và 1 số
              </p>
            </div>

            <div>
              <Label>Vai trò *</Label>
              <Select
                value={form.watch("role")}
                onValueChange={(v) => form.setValue("role", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Chọn vai trò" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="STUDENT">Student</SelectItem>
                  <SelectItem value="LECTURER">Lecturer</SelectItem>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button 
              className="w-full bg-green-600 hover:bg-green-700"
              onClick={form.handleSubmit(onSubmit)}
            >
              {editingUser ? "Cập nhật" : "Tạo người dùng"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* MODAL XEM THÔNG TIN BỔ SUNG */}
      <Dialog open={isInfoModalOpen} onOpenChange={setIsInfoModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-green-600">
              Thông tin bổ sung
            </DialogTitle>
          </DialogHeader>

          {selectedUserInfo?.loading ? (
            <div className="text-center py-8 text-gray-500">
              <p>⏳ Đang tải thông tin...</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Thông tin cơ bản */}
              <Card>
                <CardContent className="pt-6 space-y-3">
                  <div className="flex items-center gap-2 text-lg font-semibold text-green-700">
                    <Eye className="h-5 w-5" />
                    Thông tin cơ bản
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Họ tên:</span>
                      <span className="font-medium">{selectedUserInfo?.user.fullName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Email:</span>
                      <span className="font-medium">{selectedUserInfo?.user.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Vai trò:</span>
                      <span className="inline-block bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-medium">
                        {selectedUserInfo?.user.role}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Trạng thái:</span>
                      {selectedUserInfo?.user.status === "ACTIVE" ? (
                        <span className="inline-block bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-medium">
                          ACTIVE
                        </span>
                      ) : (
                        <span className="inline-block bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-medium">
                          INACTIVE
                        </span>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Thông tin sinh viên */}
              {selectedUserInfo?.user.role === "STUDENT" && (
                <Card>
                  <CardContent className="pt-6 space-y-3">
                    <div className="flex items-center gap-2 text-lg font-semibold text-green-700">
                      <GraduationCap className="h-5 w-5" />
                      Thông tin sinh viên
                    </div>
                    {selectedUserInfo?.studentInfo ? (
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Chuyên ngành:</span>
                          <span className="font-medium">{selectedUserInfo.studentInfo.major}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Năm học:</span>
                          <span className="font-medium">{selectedUserInfo.studentInfo.schoolYear}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-4 text-gray-500 bg-gray-50 rounded-md">
                        <p className="text-sm">
                          Người dùng này chưa cập nhật thông tin sinh viên
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Thông tin giáo viên */}
              {selectedUserInfo?.user.role === "LECTURER" && (
                <Card>
                  <CardContent className="pt-6 space-y-3">
                    <div className="flex items-center gap-2 text-lg font-semibold text-green-700">
                      <BookOpen className="h-5 w-5" />
                      Thông tin giáo viên
                    </div>
                    {selectedUserInfo?.teacherInfo ? (
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Học vị:</span>
                          <span className="font-medium">{selectedUserInfo.teacherInfo.degree}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Chuyên môn:</span>
                          <span className="font-medium">{selectedUserInfo.teacherInfo.specialization}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Số năm kinh nghiệm:</span>
                          <span className="font-medium">{selectedUserInfo.teacherInfo.experienceYears} năm</span>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-4 text-gray-500 bg-gray-50 rounded-md">
                        <p className="text-sm">
                          Người dùng này chưa cập nhật thông tin giáo viên
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Admin không có thông tin bổ sung */}
              {selectedUserInfo?.user.role === "ADMIN" && (
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center py-4 text-gray-500 bg-gray-50 rounded-md">
                      <p className="text-sm">
                        Vai trò Admin không có thông tin bổ sung
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              <Button 
                onClick={() => setIsInfoModalOpen(false)}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                Đóng
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}