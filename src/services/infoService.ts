// studentService.ts
import apiClient from "@/lib/axios";

export interface StudentDto {
  id?: number;
  userId: number;
  major: string;
  schoolYear: string;
}

export interface CreateStudentRequest {
  userId: number;
  major: string;
  schoolYear: string;
}

export interface UpdateStudentRequest {
  major: string;
  schoolYear: string;
}

/**
 * Tạo thông tin sinh viên mới
 */
export const createStudent = async (
  data: CreateStudentRequest
): Promise<StudentDto> => {
  console.log("Tạo sinh viên:", data);
  const res = await apiClient.post<StudentDto>("/students", data);
  return res.data;
};

/**
 * Cập nhật thông tin sinh viên theo userId
 */
export const updateStudentByUserId = async (
  userId: number,
  data: UpdateStudentRequest
): Promise<StudentDto> => {
  const res = await apiClient.put<StudentDto>(`/students/user/${userId}`, data);
  return res.data;
};

/**
 * Lấy thông tin sinh viên theo userId
 */
export const getStudentByUserId = async (
  userId: number
): Promise<StudentDto> => {
  const res = await apiClient.get<StudentDto>(`/students/user/${userId}`);
  return res.data;
};

/**
 * Xóa thông tin sinh viên theo userId
 */
export const deleteStudentByUserId = async (userId: number): Promise<void> => {
  await apiClient.delete(`/students/user/${userId}`);
};

// teacherService.ts
export interface TeacherDto {
  id?: number;
  userId: number;
  degree: string;
  specialization: string;
  experienceYears: number;
}

export interface CreateTeacherRequest {
  userId: number;
  degree: string;
  specialization: string;
  experienceYears: number;
}

export interface UpdateTeacherRequest {
  degree: string;
  specialization: string;
  experienceYears: number;
}

/**
 * Tạo thông tin giáo viên mới
 */
export const createTeacher = async (
  data: CreateTeacherRequest
): Promise<TeacherDto> => {
  console.log("Tạo giáo viên:", data);
  const res = await apiClient.post<TeacherDto>("/teachers", data);
  console.log("Tạo giáo viên:", res.data);
  return res.data;
};

/**
 * Cập nhật thông tin giáo viên theo userId
 */
export const updateTeacherByUserId = async (
  userId: number,
  data: UpdateTeacherRequest
): Promise<TeacherDto> => {
  console.log("Cập nhật giáo viên:", data);

  const res = await apiClient.put<TeacherDto>(
    `/teachers/user/${userId}`,
    data
  );
  console.log("Cập nhật giáo viên:", res.data);
  return res.data;
};

/**
 * Lấy thông tin giáo viên theo userId
 */
export const getTeacherByUserId = async (
  userId: number
): Promise<TeacherDto> => {
  const res = await apiClient.get<TeacherDto>(`/teachers/user/${userId}`);
  return res.data;
};

/**
 * Xóa thông tin giáo viên theo userId
 */
export const deleteTeacherByUserId = async (userId: number): Promise<void> => {
  await apiClient.delete(`/teachers/user/${userId}`);
};