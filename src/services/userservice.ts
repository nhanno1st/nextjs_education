import apiClient from "@/lib/axios";

export interface User {
  id: number;
  fullName: string;
  email: string;
  role: "ADMIN" | "LECTURER" | "STUDENT";
  status: "ACTIVE" | "INACTIVE";
}

export interface CreateUserData {
  email: string;
  password: string;
  fullName: string;
  role: "ADMIN" | "LECTURER" | "STUDENT";
}

export interface UpdateUserData {
  email?: string;
  fullName?: string;
  role?: "ADMIN" | "LECTURER" | "STUDENT";
  password?: string;
}

// Lấy toàn bộ user và MAP về FE model
export const getAllUsers = async (): Promise<User[]> => {
  const res = await apiClient.get("/users");

  return res.data.map((u: any) => {
    // convert role
    const rawRole = u.roles?.[0]?.name?.toUpperCase() ?? "STUDENT";

    let role: User["role"] = "STUDENT";
    if (rawRole === "ADMIN") role = "ADMIN";
    else if (rawRole === "TEACHER" || rawRole === "LECTURER") role = "LECTURER";

    // convert status backend → FE
    const status =
      u.status?.toUpperCase() === "DEACTIVATED" ? "INACTIVE" : "ACTIVE";

    return {
      id: u.id,
      fullName: u.full_name ?? u.username ?? "Unknown",
      email: u.email ?? "",
      role,
      status,
    };
  });
};

// Map role name sang role ID
const getRoleId = (role: User["role"]): number => {
  switch (role) {
    case "ADMIN":
      return 3;
    case "LECTURER":
      return 2;
    case "STUDENT":
      return 1;
    default:
      return 1;
  }
};

// Thêm user mới
export const createUser = async (data: CreateUserData) => {
  const payload = {
    username: data.email,
    email: data.email,
    password: data.password,
    full_name: data.fullName,  // 🔥 Đổi thành full_name (snake_case)
    roles: [getRoleId(data.role)],
  };
  
  console.log("📤 CREATE USER PAYLOAD:", JSON.stringify(payload, null, 2));
  
  try {
    const res = await apiClient.post("/users", payload);
    console.log("✅ CREATE USER SUCCESS:", res.data);
    return res.data;
  } catch (error: any) {
    console.error("❌ CREATE USER ERROR DETAILS:");
    console.error("  Status:", error.response?.status);
    console.error("  Status Text:", error.response?.statusText);
    console.error("  Error Data:", error.response?.data);
    console.error("  Error Message:", error.response?.data?.message);
    console.error("  Full Response:", JSON.stringify(error.response?.data, null, 2));
    throw error;
  }
};

// Cập nhật user
export const updateUser = async (userId: number, data: UpdateUserData) => {
  const payload: any = {};
  if (data.email) {
    payload.email = data.email;
    payload.username = data.email;
  }
  if (data.fullName) payload.full_name = data.fullName;  // 🔥 Đổi thành full_name
  if (data.role) payload.roles = [getRoleId(data.role)];
  if (data.password) payload.password = data.password;

  const res = await apiClient.patch(`/users/${userId}`, payload);
  return res.data;
};

// Xóa user
export const deleteUser = async (userId: number) => {
  const res = await apiClient.delete(`/users/${userId}`);
  return res.data;
};

// Deactivate user
export const deactivateUser = async (id: number) => {
  const res = await apiClient.patch(`/users/${id}/deactivate`);
  return res.data;
};

// Activate user
export const activateUser = async (id: number) => {
  const res = await apiClient.patch(`/users/${id}/activate`);
  return res.data;
};