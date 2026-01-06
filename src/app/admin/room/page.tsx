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
  getAllLocations,
  createLocation,
  updateLocation,
  deleteLocation,
  LocationDTO,
} from "@/services/locationService";

const locationSchema = yup.object().shape({
  roomName: yup.string().required("Tên phòng không được để trống"),
  description: yup.string().required("Mô tả không được để trống"),
});

export default function AdminLocationPage() {
  const [locations, setLocations] = useState<LocationDTO[]>([]);
  const [editingLocation, setEditingLocation] = useState<LocationDTO | null>(null);
  const [open, setOpen] = useState(false);

  const form = useForm({
    resolver: yupResolver(locationSchema),
  });

  /** LOAD */
  const loadLocations = async () => {
    const res = await getAllLocations();
    setLocations(res);
  };

  useEffect(() => {
    loadLocations();
  }, []);

  /** SUBMIT */
  const onSubmit = async (data: any) => {
    try {
      if (editingLocation) {
        await updateLocation(editingLocation.id, data);
        await Swal.fire("Thành công", "Đã cập nhật phòng học", "success");
      } else {
        await createLocation(data);
        await Swal.fire("Thành công", "Đã tạo phòng học", "success");
      }

      setEditingLocation(null);
      form.reset();
      setOpen(false);
      loadLocations();
    } catch (err) {
      console.error(err);
      Swal.fire("Lỗi", "Thao tác thất bại", "error");
    }
  };

  /** OPEN CREATE */
  const openCreate = () => {
    setEditingLocation(null);
    form.reset();
    setOpen(true);
  };

  /** OPEN EDIT */
  const handleEdit = (location: LocationDTO) => {
    setEditingLocation(location);
    form.setValue("roomName", location.roomName);
    form.setValue("description", location.description);
    setOpen(true);
  };

  /** DELETE */
  const handleDelete = async (id: number) => {
    const result = await Swal.fire({
      title: "Xóa phòng học?",
      text: "Không thể hoàn tác",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Xóa",
      cancelButtonText: "Huỷ",
    });

    if (!result.isConfirmed) return;

    await deleteLocation(id);
    await Swal.fire("Đã xoá!", "", "success");
    loadLocations();
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-green-700">
          Admin – Quản lý phòng học
        </h1>

        <Button className="bg-green-700" onClick={openCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Thêm phòng học
        </Button>
      </div>

      {/* LIST */}
      <div className="space-y-2">
        {locations.map((room) => (
          <Card key={room.id} className="p-4 flex justify-between">
            <div>
              <p className="font-medium">{room.roomName}</p>
              <p className="text-sm text-gray-600">{room.description}</p>
            </div>

            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => handleEdit(room)}>
                <Edit className="h-4 w-4" />
              </Button>

              <Button
                size="sm"
                variant="destructive"
                onClick={() => handleDelete(room.id)}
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
              {editingLocation ? "Chỉnh sửa phòng học" : "Tạo phòng học mới"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label>Tên phòng</Label>
              <Input {...form.register("roomName")} />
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
                {editingLocation ? "Cập nhật" : "Tạo mới"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
