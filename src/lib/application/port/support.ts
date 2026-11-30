import type {
  ticketPriorities,
  ticketStatuses,
} from "@/lib/domain/support/ticket";

export interface NewSupportTicket {
  subject: string;
  message: string;
  orderId: string | null;
}

export interface SupportTicketSummary {
  id: string;
  subject: string;
  status: (typeof ticketStatuses)[number];
  orderId: string | null;
  orderNumber: number | null;
  createdAt: Date;
}

export interface SupportTicketMessage {
  id: string;
  ticketId: string;
  sender: "customer" | "staff";
  body: string;
  createdAt: Date;
}

export interface StaffTicketSummary extends SupportTicketSummary {
  priority: (typeof ticketPriorities)[number];
  customerName: string | null;
  customerMobile: string;
  assigneeName: string | null;
}

export interface StaffTicketUpdate {
  id: string;
  status: SupportTicketSummary["status"];
  priority: StaffTicketSummary["priority"];
  reply: string;
  assignSelf: boolean;
  actorId: string;
}
