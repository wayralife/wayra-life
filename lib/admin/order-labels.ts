export const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  processing: "To ship",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

export const STATUS_STYLES: Record<string, string> = {
  pending: "bg-black/5 text-black/60",
  processing: "bg-amber-100 text-amber-900",
  shipped: "bg-blue-100 text-blue-900",
  delivered: "bg-green-100 text-green-900",
  cancelled: "bg-black/5 text-black/40",
  refunded: "bg-red-100 text-red-900",
};

