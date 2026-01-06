"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Edit, Trash2, Plus } from "lucide-react";
import Swal from "sweetalert2";

import {
  getAllSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
} from "@/services/classService";

const subjectSchema = yup.object().shape({
  subjectName: yup.string().required("Tên môn học không được để trống"),
  description: yup.string().required("Mô tả không được để trống"),
});

export default function AdminSubjectPage() {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [editingSubject, setEditingSubject] = useState<any>(null);
  const [open, setOpen] = useState(false);

  const form = useForm({
    resolver: yupResolver(subjectSchema),
  });

  /** LOAD */
  const loadSubjects = async () => {
    const res = await getAllSubjects();
    setSubjects(res);
  };

  useEffect(() => {
    loadSubjects();
  }, []);

  /** SUBMIT */
  const onSubmit = async (data: any) => {
    try {
      if (editingSubject) {
        await updateSubject(editingSubject.id, data);
        await Swal.fire("Thành công", "Đã cập nhật môn học", "success");
      } else {
        await createSubject(data);
        await Swal.fire("Thành công", "Đã tạo môn học", "success");
      }

      setEditingSubject(null);
      form.reset();
      setOpen(false);
      loadSubjects();
    } catch (err) {
      console.error(err);
      Swal.fire("Lỗi", "Thao tác thất bại", "error");
    }
  };

  /** OPEN CREATE */
  const openCreate = () => {
    setEditingSubject(null);
    form.reset();
    setOpen(true);
  };

  /** OPEN EDIT */
  const handleEdit = (subject: any) => {
    setEditingSubject(subject);
    form.setValue("subjectName", subject.subjectName);
    form.setValue("description", subject.description);
    setOpen(true);
  };

  /** DELETE */
  const handleDelete = async (id: number) => {
    const result = await Swal.fire({
      title: "Xóa môn học?",
      text: "Không thể hoàn tác",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Xóa",
      cancelButtonText: "Huỷ",
    });

    if (!result.isConfirmed) return;

    await deleteSubject(id);
    await Swal.fire("Đã xoá!", "", "success");
    loadSubjects();
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-green-700">
          Admin – Quản lý môn học
        </h1>

        <Button className="bg-green-700" onClick={openCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Tạo môn học
        </Button>
      </div>

      {/* LIST */}
      <div className="space-y-2">
        {subjects.map((subject) => (
          <Card key={subject.id} className="p-4 flex justify-between">
            <div>
              <p className="font-medium">{subject.subjectName}</p>
              <p className="text-sm text-gray-600">{subject.description}</p>
            </div>

            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => handleEdit(subject)}>
                <Edit className="h-4 w-4" />
              </Button>

              <Button
                size="sm"
                variant="destructive"
                onClick={() => handleDelete(subject.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* DIALOG FORM */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingSubject ? "Chỉnh sửa môn học" : "Tạo môn học mới"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label>Tên môn học</Label>
              <Input {...form.register("subjectName")} />
            </div>

            <div>
              <Label>Mô tả</Label>
              <Textarea rows={3} {...form.register("description")} />
            </div>

            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Huỷ
              </Button>

              <Button type="submit" className="bg-green-700">
                {editingSubject ? "Cập nhật" : "Tạo mới"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
