import { apiClient } from "./api-client";

export interface ContactMessageItem {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  subject: string;
  message: string;
  status: "UNREAD" | "READ" | "RESOLVED";
  adminNote?: string | null;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
}

export class ContactService {
  static async submit(payload: {
    name: string;
    phone: string;
    email?: string;
    subject: string;
    message: string;
  }) {
    return apiClient<{
      success: boolean;
      message?: string;
      data: { id: string; status: string };
    }>("/api/contact", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  static async adminList(params?: {
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const res = await apiClient<{
      success: boolean;
      data: {
        messages: ContactMessageItem[];
        total: number;
        unreadCount: number;
        page: number;
        totalPages: number;
      };
    }>("/api/contact/admin", { method: "GET", params });
    return res.data;
  }

  static async adminUpdateStatus(
    id: string,
    status: "UNREAD" | "READ" | "RESOLVED",
    adminNote?: string
  ) {
    const res = await apiClient<{
      success: boolean;
      data: { message: ContactMessageItem };
    }>(`/api/contact/admin/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status, adminNote }),
    });
    return res.data.message;
  }

  static async adminDelete(id: string) {
    return apiClient<{ success: boolean }>(`/api/contact/admin/${id}`, {
      method: "DELETE",
    });
  }
}
