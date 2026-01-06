import apiClient from "@/lib/axios";

export interface ActivityLog {
  id: number;
  actionType: string;
  targetTable: string;
  targetId?: number; 
  description: string;
  classId?: number;
  userId: number;
  fullName: string;
  createdAt: string;
}


export const getClasses = async (): Promise<ActivityLog[]> => {
  const response = await apiClient.get<ActivityLog[]>('/activity-logs');
  console.log("Dữ liệu log trả về từ API:", response.data);
  return response.data;
};