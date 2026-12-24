export type ExamType = "MIDTERM" | "FINAL" | "QUIZ" | "LAB" | "VIVA" | "IMPROVEMENT" | "RETAKE" | "OTHER";
export type ExamScheduleStatus = "DRAFT" | "PUBLISHED" | "CANCELLED";

export interface IExamRoom {
  id: string;
  buildingNumber: string;
  roomNumber: string;
  capacity: number;
  isActive: boolean;
}

export interface IOfferedCourseOption {
  id: string;
  course: { courseCode: string; title: string; credit?: number };
  discipline: { id?: string; name: string; code: string };
  term?: { id: string; name?: string; termNo?: number; academicSession?: string };
  studentCount?: number;
}

export interface IExamSessionCourse {
  id?: string;
  examType: ExamType;
  offeredCourse: IOfferedCourseOption;
}

export interface IExamSession {
  id: string;
  title?: string | null;
  examDate: string;
  startTime: string;
  endTime: string;
  status: ExamScheduleStatus;
  room: IExamRoom;
  courses: IExamSessionCourse[];
}

export interface ICreateExamSchedule {
  title?: string;
  roomId: string;
  examDate: string;
  startTime: string;
  endTime: string;
  offeredCourseIds: string[];
  examType: ExamType;
}

export interface IExamRoutineItem {
  examSessionId: string;
  examDate: string;
  startTime: string;
  endTime: string;
  shift: string;
  buildingNumber: string;
  roomNumber: string;
  examType: ExamType;
  course: { courseCode: string; title: string };
  discipline: { name: string; code: string };
}

export interface IApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data: T;
}
