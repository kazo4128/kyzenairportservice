export interface QuoteFormData {
  name: string;
  email: string;
  phone: string;
  pickupAddress: string;
  dropoffAddress: string;
  date: string;
  time: string;
  passengers: string;
  bags: string;
  notes?: string;
}

export type FormStatus = "idle" | "loading" | "success" | "error";
