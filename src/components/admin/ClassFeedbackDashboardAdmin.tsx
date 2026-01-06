"use client";

import { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  XAxis,
  YAxis,
  Legend,
  Bar,
} from "recharts";
import { Card } from "@/components/ui/card";

import {
  getFeedbackByClass,
  getLecturerTopicSentimentByClass,
} from "@/services/feedbackService";

// ============= API RESPONSE =============
interface TopicSentimentResponse {
  sentiment: number;
  count: number;
}

interface TeacherTopicStatsResponse {
  lecturer: TopicSentimentResponse[];
  facility: TopicSentimentResponse[];
  training_program: TopicSentimentResponse[];
  others: TopicSentimentResponse[];
}

interface FeedbackItem {
  id: number;
  content: string;
  createdAt: string;
}

export default function ClassFeedbackDashboard({
  classId,
}: {
  classId: number;
}) {
  const [topicStats, setTopicStats] =
    useState<TeacherTopicStatsResponse | null>(null);
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const statsRes = await getLecturerTopicSentimentByClass(classId);
        console.log("📊 Topic sentiment by type:", statsRes);
        setTopicStats(statsRes);

        const feedbackRes = await getFeedbackByClass(classId);
        setFeedbacks(feedbackRes);
      } catch (err) {
        console.error("❌ Load error:", err);
      }
    };

    fetchData();
  }, [classId]);

  if (!topicStats) return <p>Đang tải...</p>;

  // ===== helper to convert list -> pie data =====
  const makeSentimentPie = (list: TopicSentimentResponse[]) => [
    {
      name: "Tích cực 😀",
      value: list?.find((s) => s.sentiment === 2)?.count ?? 0,
    },
    {
      name: "Trung lập 😐",
      value: list?.find((s) => s.sentiment === 1)?.count ?? 0,
    },
    {
      name: "Tiêu cực 😡",
      value: list?.find((s) => s.sentiment === 0)?.count ?? 0,
    },
  ];

  // ===== total pie of ALL topic combined =====
  const totalPie = makeSentimentPie([
    ...topicStats.lecturer,
    ...topicStats.facility,
    ...topicStats.training_program,
    ...topicStats.others,
  ]);

  // ===== BAR CHART DATA (sum sentiment per topic) =====
  const barData = [
    {
      name: "Giảng viên",
      positive: topicStats.lecturer.find((s) => s.sentiment === 2)?.count ?? 0,
      neutral: topicStats.lecturer.find((s) => s.sentiment === 1)?.count ?? 0,
      negative: topicStats.lecturer.find((s) => s.sentiment === 0)?.count ?? 0,
    },
    {
      name: "Cơ sở vật chất",
      positive: topicStats.facility.find((s) => s.sentiment === 2)?.count ?? 0,
      neutral: topicStats.facility.find((s) => s.sentiment === 1)?.count ?? 0,
      negative: topicStats.facility.find((s) => s.sentiment === 0)?.count ?? 0,
    },
    {
      name: "Chương trình đào tạo",
      positive:
        topicStats.training_program.find((s) => s.sentiment === 2)?.count ?? 0,
      neutral:
        topicStats.training_program.find((s) => s.sentiment === 1)?.count ?? 0,
      negative:
        topicStats.training_program.find((s) => s.sentiment === 0)?.count ?? 0,
    },
    {
      name: "Khác",
      positive: topicStats.others.find((s) => s.sentiment === 2)?.count ?? 0,
      neutral: topicStats.others.find((s) => s.sentiment === 1)?.count ?? 0,
      negative: topicStats.others.find((s) => s.sentiment === 0)?.count ?? 0,
    },
  ];

  const COLORS = ["#22c55e", "#a3a3a3", "#ef4444"];

  return (
  <div className="space-y-6">

    {/* ===== 2 BIỂU ĐỒ TRÊN CÙNG 1 HÀNG ===== */}
    <div className="flex flex-col lg:flex-row gap-4">

      {/* TOTAL SENTIMENT PIE */}
      <Card className="p-4 flex-1">
        <div className="flex justify-between">
          <h2 className="font-bold text-lg mb-3">Biểu đồ cảm xúc tổng</h2>

          <button
            onClick={() => setShowDetails(v => !v)}
            className="px-3 py-1 rounded bg-blue-500 text-white text-sm"
          >
            {showDetails ? "Ẩn chi tiết" : "Xem chi tiết theo chủ đề"}
          </button>
        </div>

        <PieChart width={400} height={280}>
          <Pie
            data={totalPie}
            dataKey="value"
            cx="50%"
            cy="50%"
            outerRadius={110}
            label
          >
            {totalPie.map((_, i) => (
              <Cell key={i} fill={COLORS[i]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </Card>

      {/* BAR CHART */}
      <Card className="p-4 flex-1">
        <h2 className="font-bold text-lg mb-3">Biểu đồ cột theo chủ đề</h2>

        <BarChart width={500} height={280} data={barData}>
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="positive" fill="#22c55e" name="Tích cực" />
          <Bar dataKey="neutral" fill="#a3a3a3" name="Trung lập" />
          <Bar dataKey="negative" fill="#ef4444" name="Tiêu cực" />
        </BarChart>
      </Card>
    </div>

    {/* ========= DETAIL 4 PIE CHART ========= */}
    {showDetails && (
      <Card className="p-4">
        <h3 className="font-semibold mb-3">Chi tiết cảm xúc theo từng loại</h3>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">

          {[
            { title: "Giảng viên", data: topicStats.lecturer },
            { title: "Cơ sở vật chất", data: topicStats.facility },
            { title: "Chương trình đào tạo", data: topicStats.training_program },
            { title: "Khác", data: topicStats.others },
          ].map((item, idx) => (
            <div key={idx} className="text-center">
              <p className="font-medium mb-1">{item.title}</p>

              <PieChart width={220} height={200}>
                <Pie
                  data={makeSentimentPie(item.data)}
                  dataKey="value"
                  cx="50%"
                  cy="50%"
                  outerRadius={70}
                  label
                >
                  {COLORS.map((c, i) => (
                    <Cell key={i} fill={c} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </div>
          ))}
        </div>
      </Card>
    )}

      {/* FEEDBACK TABLE */}
      <Card className="p-4">
        <h2 className="font-bold text-lg mb-3">Danh sách phản hồi</h2>

        <table className="w-full text-sm">
          <thead>
            <tr className="font-semibold border-b">
              <th className="text-left p-2">Nội dung</th>
              <th className="text-left p-2">Ngày tạo</th>
            </tr>
          </thead>

          <tbody>
            {feedbacks.map((f) => (
              <tr key={f.id} className="border-b">
                <td className="p-2">{f.content}</td>
                <td className="p-2">{new Date(f.createdAt).toLocaleDateString('vi-VN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}