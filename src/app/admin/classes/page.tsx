"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Edit3, Trash2, ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

import {
  getClasses,
  createClass,
  updateClass,
  deleteClass,
  getAllSubjects,
  getAllTeachers,
} from "@/services/classService";

import { useForm } from "react-hook-form";

export default function AdminClassManagementPage() {
  const router = useRouter();
  const [classes, setClasses] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<any>(null);
  
  // Phân trang
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

  const form = useForm();

  // Load tất cả dữ liệu
  useEffect(() => {
    loadClasses();
    loadSubjects();
    loadTeachers();
  }, []);

  const loadClasses = async () => {
    try {
      const res = await getClasses();
      setClasses(res);
    } catch {
      toast.error("Không tải được danh sách lớp");
    }
  };

  const loadSubjects = async () => {
    try {
      const res = await getAllSubjects();
      setSubjects(res);
    } catch {
      toast.error("Không tải được danh sách môn học");
    }
  };

  const loadTeachers = async () => {
    try {
      const res = await getAllTeachers();
      setTeachers(res);
    } catch {
      toast.error("Không tải được danh sách giảng viên");
    }
  };

  const openCreate = () => {
    setEditingClass(null);
    form.reset();
    setIsModalOpen(true);
  };

  const openEdit = (item: any) => {
    setEditingClass(item);

    form.reset({
      className: item.className,
      schoolYear: item.schoolYear,
      semester: item.semester,
      description: item.description || "",
      subjectId: item.subject?.id,
      joinMode: item.joinMode,
      teacherId: item.teacher?.id,
    });

    setIsModalOpen(true);
  };

  const onSubmit = async (data: any) => {
    try {
      if (editingClass) {
        await updateClass(editingClass.id, { ...data, id: editingClass.id });
        toast.success("Cập nhật lớp thành công");
      } else {
        await createClass(data);
        toast.success("Tạo lớp thành công");
      }

      loadClasses();
      setIsModalOpen(false);
      setEditingClass(null);
      form.reset();
    } catch {
      toast.error("Xử lý thất bại");
    }
  };

  const onDelete = async (id: number) => {
    const c = await Swal.fire({
      title: "Xóa lớp?",
      text: "Hành động này không thể hoàn tác",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Xóa",
      cancelButtonText: "Hủy",
    });

    if (!c.isConfirmed) return;

    try {
      await deleteClass(id);
      toast.success("Đã xóa lớp");
      loadClasses();
    } catch {
      toast.error("Xóa thất bại");
    }
  };

  const viewSchedule = (classId: number) => {
    router.push(`/admin/classes/schedule/session/${classId}`);
  };

  // Tính toán phân trang
  const totalPages = Math.ceil(classes.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentClasses = classes.slice(startIndex, endIndex);

  const goToPage = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-green-700">
          Quản lý lớp học (Admin)
        </h1>

        <Button className="bg-green-700 hover:bg-green-800" onClick={openCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Thêm lớp học
        </Button>
      </div>

      {/* Danh sách lớp */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {currentClasses?.map((item: any) => (
          <Card key={item.id} className="shadow">
            <CardHeader>
              <CardTitle className="flex justify-between">
                <span>{item.className}</span>
                <span className="text-sm text-gray-500">{item.code}</span>
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-2 text-sm">
              <p>Niên khóa: {item.schoolYear}</p>
              <p>Học kỳ: {item.semester}</p>
              <p>Môn học: {item.subject?.name ?? "—"}</p>

              <p>Giảng viên: {item.teacher?.fullName ?? "—"}</p>

              <p>Chế độ tham gia: {item.joinMode}</p>

              <div className="flex gap-2 mt-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => viewSchedule(item.id)}
                  className="bg-blue-50 hover:bg-blue-100 border-blue-300"
                >
                  <Calendar className="w-4 h-4 mr-1" />
                  Xem lịch
                </Button>

                <Button variant="outline" size="sm" onClick={() => openEdit(item)}>
                  <Edit3 className="w-4 h-4 mr-1" />
                  Sửa
                </Button>

                <Button variant="destructive" size="sm" onClick={() => onDelete(item.id)}>
                  <Trash2 className="w-4 h-4 mr-1" />
                  Xóa
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Phân trang */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-6">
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
              className={currentPage === page ? "bg-green-700 hover:bg-green-800" : ""}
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

      {/* Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingClass ? "Chỉnh sửa lớp học" : "Tạo lớp học mới"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-3">
            <div>
              <Label>Tên lớp</Label>
              <Input {...form.register("className")} />
            </div>

            <div>
              <Label>Niên khóa</Label>
              <Input type="number" {...form.register("schoolYear")} />
            </div>

            <div>
              <Label>Học kỳ</Label>
              <Select
                value={form.watch("semester")}
                onValueChange={(v) => form.setValue("semester", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Chọn học kỳ" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Học kỳ 1">Học kỳ 1</SelectItem>
                  <SelectItem value="Học kỳ 2">Học kỳ 2</SelectItem>
                  <SelectItem value="Học kỳ hè">Học kỳ hè</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Môn học</Label>
              <Select
                value={form.watch("subjectId")?.toString()}
                onValueChange={(v) => form.setValue("subjectId", Number(v))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Chọn môn học" />
                </SelectTrigger>
                <SelectContent>
                  {subjects?.map((s: any) => (
                    <SelectItem key={s.id} value={s.id.toString()}>
                      {s.subjectName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Giảng viên</Label>
              <Select
                value={form.watch("teacherId")?.toString()}
                onValueChange={(v) => form.setValue("teacherId", Number(v))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Chọn giảng viên" />
                </SelectTrigger>
                <SelectContent>
                  {teachers?.map((t: any) => (
                    <SelectItem key={t.id} value={t.id.toString()}>
                      {t.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Chế độ tham gia</Label>
              <Select
                value={form.watch("joinMode")}
                onValueChange={(v) => form.setValue("joinMode", v as any)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Chọn chế độ" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="AUTO">AUTO</SelectItem>
                  <SelectItem value="APPROVAL">APPROVAL</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Mô tả</Label>
              <Textarea {...form.register("description")} />
            </div>

            <Button 
              className="w-full bg-green-700 hover:bg-green-800"
              onClick={form.handleSubmit(onSubmit)}
            >
              {editingClass ? "Cập nhật" : "Tạo lớp"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}