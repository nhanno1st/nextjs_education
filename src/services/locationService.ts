import apiClient from "@/lib/axios";

export interface LocationDTO {
  id: number;
  roomName: string;
  description: string;
}

export const getAllLocations = async (): Promise<LocationDTO[]> => {
  const res = await apiClient.get("/auth/locations");
  return res.data;
};

export const createLocation = async (data: Omit<LocationDTO, "id">) => {
  const res = await apiClient.post("/auth/locations", data);
  return res.data;
};

export const updateLocation = async (id: number, data: Omit<LocationDTO, "id">) => {
  const res = await apiClient.put(`/auth/locations/${id}`, data);
  return res.data;
};

export const deleteLocation = async (id: number) => {
  const res = await apiClient.delete(`/auth/locations/${id}`);
  return res.data;
};
