import { apiClient } from "./api-client";

export interface ScholarshipProgramItem {
  id: string;
  slug: string;
  titleEn: string;
  titleHi: string;
  titleGu?: string | null;
  amount: string;
  eligibilityEn: string;
  eligibilityHi: string;
  eligibilityGu?: string | null;
  deadline: string;
  academicYear: string;
  isActive: boolean;
}

export interface ScholarshipApplicationItem {
  id: string;
  applicationNo: string;
  programId?: string | null;
  programTitle: string;
  studentName: string;
  fatherOrSpouse: string;
  gotra: string;
  contact: string;
  email?: string | null;
  village: string;
  district: string;
  state: string;
  institution: string;
  courseOrClass: string;
  percentage: number;
  familyIncome?: string | null;
  documentUrl?: string | null;
  statement?: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  reviewNote?: string | null;
  createdAt: string;
}

export class ScholarshipService {
  static async getActivePrograms(): Promise<ScholarshipProgramItem[]> {
    const res = await apiClient<{
      success: boolean;
      data: { programs: ScholarshipProgramItem[] };
    }>("/api/scholarships/programs", { method: "GET" });
    return res.data?.programs || [];
  }

  static async apply(payload: {
    programId?: string;
    programTitle: string;
    studentName: string;
    fatherOrSpouse: string;
    gotra: string;
    contact: string;
    email?: string;
    village: string;
    district: string;
    state: string;
    institution: string;
    courseOrClass: string;
    percentage: number;
    familyIncome?: string;
    documentUrl?: string;
    statement?: string;
  }) {
    return apiClient<{
      success: boolean;
      message?: string;
      data: {
        application: {
          id: string;
          applicationNo: string;
          studentName: string;
          programTitle: string;
          status: string;
        };
      };
    }>("/api/scholarships/apply", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  static async adminListApplications(params?: {
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const res = await apiClient<{
      success: boolean;
      data: {
        applications: ScholarshipApplicationItem[];
        total: number;
        page: number;
        totalPages: number;
      };
    }>("/api/scholarships/admin/applications", { method: "GET", params });
    return res.data;
  }

  static async adminReviewApplication(
    id: string,
    status: "APPROVED" | "REJECTED",
    note?: string
  ) {
    return apiClient<{
      success: boolean;
      data: { application: ScholarshipApplicationItem };
    }>(`/api/scholarships/admin/applications/${id}/review`, {
      method: "POST",
      body: JSON.stringify({ status, note }),
    });
  }
}
