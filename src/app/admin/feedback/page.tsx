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
  getLecturerTopicSentimentAll,
  getLecturerTopStar,
  getClassTopStar,
} from "@/services/feedbackService";

// ===== sentiment stats types =====
interface TopicSentimentResponse {
  sentiment: number;
  count: number;
}

interface AdminTopicStatsResponse {
  lecturer: TopicSentimentResponse[];
  facility: TopicSentimentResponse[];
  training_program: TopicSentimentResponse[];
  others: TopicSentimentResponse[];
}

// ===== TOP LECTURER =====
interface LecturerRankItem {
  lecturerId: number;
  lecturerName: string;
  positive: number;
  neutral: number;
  negative: number;
  avgScore: number;
  stars: number;
}

interface TopLecturerResponse {
  top_best: LecturerRankItem[];
  top_worst: LecturerRankItem[];
}

// ===== TOP CLASS =====
interface ClassRankItem {
  classId: number;
  className: string;
  teacherName: string;
  positive: number;
  neutral: number;
  negative: number;
  avgScore: number;
  stars: number;
}

interface TopClassResponse {
  top_best: ClassRankItem[];
  top_worst: ClassRankItem[];
}

export default function AdminFeedbackDashboard() {
  const [topicStats, setTopicStats] =
    useState<AdminTopicStatsResponse | null>(null);

  const [topLecturers, setTopLecturers] =
    useState<TopLecturerResponse | null>(null);

  const [topClasses, setTopClasses] =
    useState<TopClassResponse | null>(null);

  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const statsRes = await getLecturerTopicSentimentAll();
        setTopicStats(statsRes);

        const topLecturerRes = await getLecturerTopStar();
        setTopLecturers(topLecturerRes);

        const topClassRes = await getClassTopStar();
        setTopClasses(topClassRes);

      } catch (err) {
        console.error("❌ Load error:", err);
      }
    };

    fetchData();
  }, []);

  if (!topicStats) return <p>Đang tải...</p>;

  // ===== helper convert list -> pie data =====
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

  const totalPie = makeSentimentPie([
    ...topicStats.lecturer,
    ...topicStats.facility,
    ...topicStats.training_program,
    ...topicStats.others,
  ]);

  const barData = [
    {
      name: "Giảng viên",
      positive: topicStats.lecturer.find(s => s.sentiment === 2)?.count ?? 0,
      neutral: topicStats.lecturer.find(s => s.sentiment === 1)?.count ?? 0,
      negative: topicStats.lecturer.find(s => s.sentiment === 0)?.count ?? 0,
    },
    {
      name: "Cơ sở vật chất",
      positive: topicStats.facility.find(s => s.sentiment === 2)?.count ?? 0,
      neutral: topicStats.facility.find(s => s.sentiment === 1)?.count ?? 0,
      negative: topicStats.facility.find(s => s.sentiment === 0)?.count ?? 0,
    },
    {
      name: "Chương trình đào tạo",
      positive: topicStats.training_program.find(s => s.sentiment === 2)?.count ?? 0,
      neutral: topicStats.training_program.find(s => s.sentiment === 1)?.count ?? 0,
      negative: topicStats.training_program.find(s => s.sentiment === 0)?.count ?? 0,
    },
    {
      name: "Khác",
      positive: topicStats.others.find(s => s.sentiment === 2)?.count ?? 0,
      neutral: topicStats.others.find(s => s.sentiment === 1)?.count ?? 0,
      negative: topicStats.others.find(s => s.sentiment === 0)?.count ?? 0,
    },
  ];

  const COLORS = ["#22c55e", "#a3a3a3", "#ef4444"];

  return (
    <div className="space-y-6">

      {/* ===== MAIN CHARTS ROW ===== */}
      <div className="flex flex-col lg:flex-row gap-4">

        <Card className="p-4 flex-1">
          <div className="flex justify-between">
            <h2 className="font-bold text-lg mb-3">
              Biểu đồ cảm xúc tổng (Tất cả lớp)
            </h2>

            <button
              onClick={() => setShowDetails(v => !v)}
              className="px-3 py-1 rounded bg-blue-500 text-white text-sm"
            >
              {showDetails ? "Ẩn chi tiết" : "Xem chi tiết theo topic"}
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

      {/* ===== DETAIL PIE ===== */}
      {showDetails && (
        <Card className="p-4">
          <h3 className="font-semibold mb-3">Chi tiết theo từng nhóm</h3>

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

      {/* ===== ⭐ TOP LECTURER LIST ===== */}
      {topLecturers && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

          <Card className="p-4">
            <h3 className="font-bold text-lg mb-2">🏆 Top 10 giảng viên được đánh giá cao nhất</h3>

            <table className="w-full text-sm">
              <thead>
                <tr className="border-b font-semibold">
                  <th className="text-left">Giảng viên</th>
                  <th>Sao ⭐</th>
                  <th>Tích cực</th>
                </tr>
              </thead>
              <tbody>
                {topLecturers.top_best.map(l => (
                  <tr key={l.lecturerId} className="border-b">
                    <td>{l.lecturerName}</td>
                    <td className="text-center">{l.stars.toFixed(1)}</td>
                    <td className="text-center">{l.positive}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          <Card className="p-4">
            <h3 className="font-bold text-lg mb-2">⚠️ Top 10 giảng viên cần xem xét</h3>

            <table className="w-full text-sm">
              <thead>
                <tr className="border-b font-semibold">
                  <th className="text-left">Giảng viên</th>
                  <th>Sao ⭐</th>
                  <th>Tiêu cực</th>
                </tr>
              </thead>
              <tbody>
                {topLecturers.top_worst.map(l => (
                  <tr key={l.lecturerId} className="border-b">
                    <td>{l.lecturerName}</td>
                    <td className="text-center">{l.stars.toFixed(1)}</td>
                    <td className="text-center">{l.negative}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {/* ===== 🏫 TOP CLASS LIST ===== */}
      {topClasses && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

          <Card className="p-4">
            <h3 className="font-bold text-lg mb-2">🏫 Top 10 lớp có đánh giá cao nhất</h3>

            <table className="w-full text-sm">
              <thead>
                <tr className="border-b font-semibold">
                  <th className="text-left">Lớp</th>
                  <th>Giảng viên</th>
                  <th>Sao ⭐</th>
                </tr>
              </thead>
              <tbody>
                {topClasses.top_best.map(c => (
                  <tr key={c.classId} className="border-b">
                    <td>
                    <a
                        href={`/admin/feedback/class/${c.classId}`}
                        className="text-gray-800 flex items-center gap-1 hover:underline"
                    >
                        {c.className}
                        <span>↗</span>
                    </a>
                    </td>
                    <td className="text-center">{c.teacherName}</td>
                    <td className="text-center">{c.stars.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          <Card className="p-4">
            <h3 className="font-bold text-lg mb-2">📉 Top 10 lớp cần xem xét lại</h3>

            <table className="w-full text-sm">
              <thead>
                <tr className="border-b font-semibold">
                  <th className="text-left">Lớp</th>
                  <th>Giảng viên</th>
                  <th>Sao ⭐</th>
                </tr>
              </thead>
              <tbody>
                {topClasses.top_worst.map(c => (
                  <tr key={c.classId} className="border-b">
                    <td>
                    <a
                        href={`/admin/feedback/class/${c.classId}`}
                        className="text-gray-800 flex items-center gap-1 hover:underline"
                    >
                        {c.className}
                        <span>↗</span>
                    </a>
                    </td>
                    <td className="text-center">{c.teacherName}</td>
                    <td className="text-center">{c.stars.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

        </div>
      )}
    </div>
  );
}