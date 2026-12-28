export type Role = "student" | "staff" | "admin";

export type Resource = {
  id: string;
  name: string;
  category: string;
  description: string | null;
  location: string | null;
  totalUnits: number;
  availableUnits: number;
};

export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";

export type Booking = {
  id: string;
  resourceId: string;
  resourceName: string;
  studentName?: string;
  quantity: number;
  startTime: string;
  endTime: string;
  status: BookingStatus;
  notes: string | null;
  createdAt: string;
};

export type Paged<T> = {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
};

export type NewBooking = {
  resourceId: string;
  quantity: number;
  startTime: string;
  endTime: string;
  notes?: string;
};
