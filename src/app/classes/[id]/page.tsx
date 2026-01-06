"use client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Navigation from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft } from "lucide-react";
import { StudentsTab } from "@/components/classDetails/StudentsTab";
import { OverviewTab } from "@/components/classDetails/OverviewTab";
import { getClassById, getStudentInClasses } from "@/services/classService";
import { AssignmentsTab } from "@/components/classDetails/AssignmentsTab";
import { getAssignmentsByClassId } from "@/services/assignmentService";
import { getDocumentsByClassId } from "@/services/documentService";
import { DocumentsTab } from "@/components/classDetails/DocumentsTab";
import AssignmentNotificationToast from "@/components/assignment/AssignmentNotificationToast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { submitFeedback } from "@/services/feedbackService";
import { toast } from "react-toastify";

import { getSubmissionsByClassId } from "@/services/submissionService";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";


export default function ClassDetailPage() {
  const params = useParams();
  const router = useRouter();

  const [openFeedback, setOpenFeedback] = useState(false);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  const [user, setUser] = useState<any>(null);
  const [classData, setClassData] = useState<any>(null);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [redirectPath, setRedirectPath] = useState("/classes");

  useEffect(() => {
    // Lấy user từ localStorage
    // const userData = JSON.parse(localStorage.getItem("role") || "{}")
    // setUser(userData)
    // // Xác định đường dẫn quay lại theo vai trò
    // if (userData?.role === "teacher") {
    //   setRedirectPath("/classes/teacher")
    // } else if (userData?.role === "student") {
    //   setRedirectPath("/classes/student")
    // }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const classId = Number(params.id);
        console.log("Fetching class data for ID:", classId);

        getClassById(classId)
          .then((data) => {
            console.log("Classes data:", data);
            setClassData(data);
          })
          .catch((err) => console.error("Lỗi khi lấy lớp:", err));

        getStudentInClasses(classId).then((data) => {
          console.log("Classes data:", data);
          setStudents(data);
        });

        getAssignmentsByClassId(classId).then((data) => {
          console.log("Assignments data:", data);
          setAssignments(data);
        });

        getDocumentsByClassId(classId).then((data) => {
          console.log("Documents data:", data);
          setDocuments(data);
        });

      } catch (error: any) {
        console.error("Lỗi khi tải dữ liệu lớp học:", error);
        toast.error(
          error?.response?.data?.messages?.[0] ??
            "Không thể tải dữ liệu lớp học!"
        );

      }
    };

    if (params.id) {
      fetchData();
    }
  }, [params.id]);

  const handleSubmitFeedback = async () => {
  if (!content.trim()) {
    toast.error("Vui lòng nhập nội dung feedback");
    return;
  }

  try {
    setLoading(true);

    await submitFeedback({
      classId: Number(params.id),
      content
    });

    toast.success("Gửi feedback thành công");
    setOpenFeedback(false);
    setContent("");

  } catch (err: any) {
    toast.error(err?.response?.data?.messages?.[0] ?? "Gửi feedback thất bại");
  } finally {
    setLoading(false);
  }
};
  const handleCopyClassCode = () => {
    if (classData?.code) {
      navigator.clipboard.writeText(classData.code);

      toast.success("Đã sao chép mã lớp: " + classData.code);

    }
  };

  // if (!user || !classData) return <div>Đang tải dữ liệu...</div>
  if (!classData) {
    return (
      <div>
        <Navigation />
        <div className="container mx-auto p-6 h-96 flex justify-center items-center">
          <DotLottieReact
            src="/animations/loading.lottie"
            loop
            autoplay
          />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            {/* Bên trái: Nút quay lại + Thông tin lớp */}
            <div className="flex items-center gap-4">
              <Link href={redirectPath}>
                <Button variant="ghost" size="sm" onClick={() => router.back()}>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Quay lại
                </Button>
              </Link>

              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {classData.className}
                </h1>
                <p className="text-gray-600">{classData.description}</p>
              </div>
            </div>
            <div className="flex gap-3">
              {localStorage.getItem('role') === "student" && (
                    <Button
            variant="outline"
            onClick={() => setOpenFeedback(true)}
          >
            Gửi Feedback
          </Button>
              )}
            {/* Bên phải: Dropdown lịch học */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="default" size="sm">
                  Lịch học
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                
                <DropdownMenuItem asChild>
                  <Link
                    href={`/classes/teacher/schedule/session/${classData.id}`}
                  >

                    Xem lịch
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            </div>
          </div>
        </div>
        <Dialog open={openFeedback} onOpenChange={setOpenFeedback}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Gửi feedback cho lớp</DialogTitle>
    </DialogHeader>

    <div className="space-y-4">

      <div>
        <Label>Nội dung feedback</Label>
        <Textarea
          rows={4}
          placeholder="Nhập góp ý của bạn..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      </div>

      <Button
        className="w-full"
        onClick={handleSubmitFeedback}
        disabled={loading}
      >
        {loading ? "Đang gửi..." : "Gửi feedback"}
      </Button>
    </div>
  </DialogContent>
</Dialog>
        {/* Tabs */}
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-6"
        >
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Tổng quan</TabsTrigger>
            <TabsTrigger value="students">
              Học sinh ({Array.isArray(students) ? students.length : 0})
            </TabsTrigger>
            <TabsTrigger value="assignments">Bài tập</TabsTrigger>
            <TabsTrigger value="documents">Tài liệu</TabsTrigger>
          </TabsList>
          <TabsContent value="overview">
            <OverviewTab
              classData={classData}
              assignments={assignments}
              documents={documents}
              countstudents={students.length}
              onCopyClassCode={handleCopyClassCode}
            />
          </TabsContent>

          <TabsContent value="students">
            <StudentsTab students={students} user={user} />
          </TabsContent>

          <TabsContent value="assignments">
            <AssignmentsTab assignments={assignments} classData={classData} countstudents={students.length} />

          </TabsContent>

          <TabsContent value="documents">
            <DocumentsTab documents={documents} classData={classData} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
