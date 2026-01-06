import AdminFeedbackDashboard from "@/components/admin/AdminFeedbackDashboard";
import ClassFeedbackDashboard from "@/components/classes/ClassFeedbackDashboard";

export default function TeacherClassFeedbackPage({ params }: { params: { id: string } }) {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Feedback của lớp</h1>
      <AdminFeedbackDashboard />

      {/* <ClassFeedbackDashboard classId={Number(params.id)} /> */}
    </div>
  );
}
