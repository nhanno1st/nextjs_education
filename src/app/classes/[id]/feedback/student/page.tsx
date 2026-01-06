"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import axios from "axios";

export default function FeedbackByClassPage() {
  const { classId } = useParams();
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");

    try {
      const token = localStorage.getItem("access_token");

      await axios.post(
        `http://localhost:8080/api/student/classes/${classId}/feedback`,
        { content },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setMsg("🎉 Gửi feedback thành công");
      setContent("");
    } catch (err) {
      setMsg("❌ Gửi feedback thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center items-center p-4">
      <div className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-lg">

        <h1 className="text-xl font-bold text-center mb-2">
          📝 Feedback lớp {classId}
        </h1>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <textarea
            className="w-full border rounded-lg px-3 py-2 focus:ring focus:ring-blue-300 outline-none"
            rows={5}
            placeholder="Nhập cảm nhận của bạn về lớp học..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />

          <button
            disabled={loading}
            className="w-full py-2 rounded-lg text-white font-semibold bg-blue-600 hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? "Đang gửi..." : "Gửi feedback"}
          </button>
        </form>

        {msg && (
          <div className="mt-4 p-3 rounded-lg bg-gray-100 text-center">
            {msg}
          </div>
        )}
      </div>
    </div>
  );
}
