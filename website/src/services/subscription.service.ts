import { apiClient } from "./api-client";

export type SubscriptionSource =
  | "newsletter"
  | "matrimonial"
  | "business-directory"
  | "careers";

export interface SubscriptionItem {
  id: string;
  email: string;
  source: SubscriptionSource;
  name?: string | null;
  phone?: string | null;
  isActive: boolean;
  createdAt: string;
}

export class SubscriptionService {
  static async subscribe(payload: {
    email: string;
    source: SubscriptionSource;
    name?: string;
    phone?: string;
  }) {
    return apiClient<{
      success: boolean;
      message?: string;
      data: { id: string; email: string; source: string };
    }>("/api/subscriptions", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  static async adminList(source?: string) {
    const res = await apiClient<{
      success: boolean;
      data: { subscriptions: SubscriptionItem[]; total: number };
    }>("/api/subscriptions/admin", {
      method: "GET",
      params: source && source !== "all" ? { source } : undefined,
    });
    return res.data;
  }

  static async adminDelete(id: string) {
    return apiClient<{ success: boolean }>(`/api/subscriptions/admin/${id}`, {
      method: "DELETE",
    });
  }
}
