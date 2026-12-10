import { apiClient } from "./api-client";

export interface BloodDonorItem {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  bloodGroup: string;
  village?: string | null;
  city: string;
  district?: string | null;
  state: string;
  gotra?: string | null;
  isAvailable: boolean;
  status?: "PENDING" | "APPROVED" | "REJECTED";
  createdAt?: string;
}

export interface BloodDonorStats {
  totalApprovedDonors: number;
  activeDonors: number;
  districtsCovered: number;
}

export class BloodDonorService {
  static async searchPublic(params?: {
    bloodGroup?: string;
    location?: string;
  }) {
    const res = await apiClient<{
      success: boolean;
      data: {
        donors: BloodDonorItem[];
        count: number;
        stats: BloodDonorStats;
      };
    }>("/api/blood-donors", { method: "GET", params });
    return res.data;
  }

  static async register(payload: {
    name: string;
    phone: string;
    email?: string;
    bloodGroup: string;
    village?: string;
    city: string;
    district?: string;
    state?: string;
    gotra?: string;
  }) {
    return apiClient<{
      success: boolean;
      message?: string;
      data: { donor: Partial<BloodDonorItem> };
    }>("/api/blood-donors/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  static async adminList(params?: {
    status?: string;
    bloodGroup?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const res = await apiClient<{
      success: boolean;
      data: {
        donors: BloodDonorItem[];
        total: number;
        page: number;
        totalPages: number;
      };
    }>("/api/blood-donors/admin", { method: "GET", params });
    return res.data;
  }

  static async adminReview(
    id: string,
    payload: { status: "APPROVED" | "REJECTED"; isAvailable?: boolean }
  ) {
    const res = await apiClient<{
      success: boolean;
      data: { donor: BloodDonorItem };
    }>(`/api/blood-donors/admin/${id}/review`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    return res.data.donor;
  }

  static async adminDelete(id: string) {
    return apiClient<{ success: boolean }>(`/api/blood-donors/admin/${id}`, {
      method: "DELETE",
    });
  }
}
