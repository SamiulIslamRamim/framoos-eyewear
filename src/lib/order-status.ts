export const STATUSES = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"] as const;
export type Status = (typeof STATUSES)[number];

export const NEXT: Record<Status, Status[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED", "CANCELLED"], // cancel = refused / returned on delivery
  DELIVERED: [],
  CANCELLED: [],
};

export const ACTION_LABEL: Record<Status, string> = {
  PENDING: "", CONFIRMED: "Confirm Order", SHIPPED: "Mark Shipped", DELIVERED: "Mark Delivered", CANCELLED: "Cancel Order",
};