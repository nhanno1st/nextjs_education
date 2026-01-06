export interface ClassItem {
  data(data: any): unknown;
  id: number;
  className: string;
  schoolYear: number;
  semester: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  teacherId: number;
  subjectId: number;
  joinMode: 'AUTO' | 'APPROVAL' ;
}
export interface ClassItemDetail {
  data(data: any): unknown;
  id: number;
  className: string;
  schoolYear: number;
  semester: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  teacher: {
      id: number
      fullName: string
      // có thể thêm email, avatar, v.v nếu cần
    }
  subject: {
      id: number
      name: string
      // có thể thêm email, avatar, v.v nếu cần
    }
  joinMode: 'AUTO' | 'APPROVAL' ;
}
