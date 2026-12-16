import { apiClient } from "./api-client";

export interface Member {
  id: string;
  memberId: string;
  name: string;
  fatherOrSpouse?: string | null;
  gotra: string;
  designation?: string | null;
  village: string;
  district: string;
  state: string;
  occupation?: string | null;
  bloodGroup?: string | null;
  contact: string;
  photoUrl?: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  reviewNote?: string | null;
  adminNote?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RegisterMemberInput {
  name: string;
  fatherOrSpouse?: string;
  gotra: string;
  designation?: string;
  village: string;
  district: string;
  state: string;
  occupation?: string;
  bloodGroup?: string;
  contact: string;
  photoUrl?: string;
}

export interface ListMembersResponse {
  success: boolean;
  data: {
    members: Member[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export class MemberService {
  static async register(data: RegisterMemberInput) {
    return apiClient<{
      success: boolean;
      data: { id: string; memberId: string; status: string };
    }>("/api/members", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  static async listMembers(
    params: {
      status?: string;
      gotra?: string;
      village?: string;
      district?: string;
      startDate?: string;
      endDate?: string;
      search?: string;
      page?: number;
      limit?: number;
    } = {}
  ): Promise<ListMembersResponse["data"]> {
    const res = await apiClient<ListMembersResponse>("/api/members", {
      method: "GET",
      params,
    });
    return res.data;
  }

  static async getMemberById(id: string): Promise<Member> {
    const res = await apiClient<{
      success: boolean;
      data: { member: Member };
    }>(`/api/members/${id}`, { method: "GET" });
    return res.data.member;
  }

  static async updateMember(
    id: string,
    data: Partial<RegisterMemberInput> & {
      status?: "PENDING" | "APPROVED" | "REJECTED";
      reviewNote?: string;
      adminNote?: string;
    }
  ): Promise<Member> {
    const res = await apiClient<{
      success: boolean;
      data: { member: Member };
    }>(`/api/members/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
    return res.data.member;
  }

  static async deleteMember(id: string) {
    return apiClient<{ success: boolean; data: { deleted: boolean } }>(
      `/api/members/${id}`,
      { method: "DELETE" }
    );
  }

  static async approveMember(id: string, note?: string) {
    return apiClient<{ success: boolean; data: { member: Member } }>(
      `/api/members/${id}/approve`,
      {
        method: "POST",
        body: JSON.stringify({ note: note || undefined }),
      }
    );
  }

  static async rejectMember(id: string, note?: string) {
    return apiClient<{ success: boolean; data: { member: Member } }>(
      `/api/members/${id}/reject`,
      {
        method: "POST",
        body: JSON.stringify({ note: note || undefined }),
      }
    );
  }

  static async updateStatus(
    id: string,
    status: "PENDING" | "APPROVED" | "REJECTED",
    reviewNote?: string,
    adminNote?: string
  ) {
    return apiClient<{ success: boolean; data: { member: Member } }>(
      `/api/members/${id}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ status, reviewNote, adminNote }),
      }
    );
  }

  static async updateAdminNote(id: string, adminNote: string) {
    return apiClient<{ success: boolean; data: { member: Member } }>(
      `/api/members/${id}/note`,
      {
        method: "PATCH",
        body: JSON.stringify({ adminNote }),
      }
    );
  }

  static async exportCsv(
    params: {
      status?: string;
      gotra?: string;
      village?: string;
      district?: string;
      startDate?: string;
      endDate?: string;
      search?: string;
    } = {}
  ): Promise<string> {
    const query = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v) query.set(k, String(v));
    }
    const res = await fetch(`/api/members/export?${query.toString()}`, {
      method: "GET",
      credentials: "include",
    });
    if (!res.ok) throw new Error("Failed to export CSV");
    return res.text();
  }
}
