import { apiClient } from "./api-client";

export interface LeaderItem {
  id: string;
  name: string;
  nameHi: string;
  nameGu?: string | null;
  designation: string;
  designationHi: string;
  designationGu?: string | null;
  bio: string;
  bioHi?: string | null;
  image?: string | null;
  phone?: string | null;
  email?: string | null;
  facebookUrl?: string | null;
  twitterUrl?: string | null;
  instagramUrl?: string | null;
  linkedinUrl?: string | null;
  category: "national" | "youth" | "women" | "district";
  sortOrder: number;
  isActive: boolean;
}

export interface ExecutiveMemberItem {
  id: string;
  name: string;
  nameHi: string;
  nameGu?: string | null;
  designation: string;
  designationHi: string;
  designationGu?: string | null;
  state: "gujarat" | "mp" | "rajasthan";
  district: string;
  phone?: string | null;
  image?: string | null;
  sortOrder: number;
  isActive: boolean;
}

export class LeaderService {
  static async getPublicLeaders(category?: string): Promise<LeaderItem[]> {
    const res = await apiClient<{
      success: boolean;
      data: { leaders: LeaderItem[] };
    }>("/api/leaders", {
      method: "GET",
      params: category && category !== "all" ? { category } : undefined,
    });
    return res.data?.leaders || [];
  }

  static async getPublicExecutives(
    state?: string
  ): Promise<ExecutiveMemberItem[]> {
    const res = await apiClient<{
      success: boolean;
      data: { executiveMembers: ExecutiveMemberItem[] };
    }>("/api/leaders/executives", {
      method: "GET",
      params: state && state !== "all" ? { state } : undefined,
    });
    return res.data?.executiveMembers || [];
  }

  static async adminListAll() {
    const res = await apiClient<{
      success: boolean;
      data: {
        leaders: LeaderItem[];
        executiveMembers: ExecutiveMemberItem[];
      };
    }>("/api/leaders/admin", { method: "GET" });
    return res.data;
  }

  static async createLeader(payload: Partial<LeaderItem>) {
    const res = await apiClient<{
      success: boolean;
      data: { leader: LeaderItem };
    }>("/api/leaders/admin", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data.leader;
  }

  static async deleteLeader(id: string) {
    return apiClient<{ success: boolean }>(`/api/leaders/admin/${id}`, {
      method: "DELETE",
    });
  }

  static async createExecutive(payload: Partial<ExecutiveMemberItem>) {
    const res = await apiClient<{
      success: boolean;
      data: { executiveMember: ExecutiveMemberItem };
    }>("/api/leaders/admin/executives", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data.executiveMember;
  }

  static async deleteExecutive(id: string) {
    return apiClient<{ success: boolean }>(
      `/api/leaders/admin/executives/${id}`,
      { method: "DELETE" }
    );
  }
}
