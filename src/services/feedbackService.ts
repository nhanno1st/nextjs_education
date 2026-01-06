import apiClient from "@/lib/axios";

export interface SubmitFeedbackDTO {
  classId: number;
  content: string;
}

export const submitFeedback = async (data: SubmitFeedbackDTO) => {
  const response = await apiClient.post(
    `/student/classes/${data.classId}/feedback`,
    {
      content: data.content, // phải bọc vào object JSON
    }
  );
  return response.data;
};

interface FeedbackStatisticResponse {
  classId: number;
  sentimentStats: Array<{
    sentiment: number; // 0 1 2
    count: number;
  }>;
  topicStats: Array<{
    topic: number; // 0 1 2 3
    count: number;
  }>;
}
export interface FeedbackItem {
  id: number;
  content: string;  // lecturer/facility/...
  createdAt: string;
}

// 📊 API: thống kê feedback theo lớp
export const getFeedbackStatisticsByClass = async (classId: number) => {
  const res = await apiClient.get<FeedbackStatisticResponse>(
    `/lecturer/classes/${classId}/feedback-summary`
  );
  return res.data;
};

// 📝 API: danh sách feedback theo lớp
export const getFeedbackByClass = async (classId: number) => {
  const res = await apiClient.get<FeedbackItem[]>(
    `/lecturer/classes/${classId}/feedbacks`
  );
  return res.data;
};

export const getLecturerTopicSentimentByClass = async (classId: number) => {
  const res = await apiClient.get(`/lecturer/${classId}`);
  return res.data;
};
export const getLecturerTopicSentimentAll = async () => {
  const res = await apiClient.get(`/admin/all`);
  return res.data;
};
export const getLecturerTopStar = async () => {
  const res = await apiClient.get("/admin/lecturers");
  return res.data;
}

  export const getClassTopStar = async () => {
  const res = await apiClient.get("/admin/ranking");
  return res.data;
};