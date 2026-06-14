import type { BookingStatus } from "@/lib/supabase";

const config: Record<BookingStatus, { label: string; classes: string }> = {
  pending: {
    label: "Pending",
    classes: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
  },
  confirmed: {
    label: "Confirmed",
    classes: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  },
  in_progress: {
    label: "In Progress",
    classes: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  },
  completed: {
    label: "Completed",
    classes: "bg-green-500/15 text-green-400 border-green-500/30",
  },
  cancelled: {
    label: "Cancelled",
    classes: "bg-red-500/15 text-red-400 border-red-500/30",
  },
};

export default function StatusBadge({ status }: { status: BookingStatus }) {
  const { label, classes } = config[status] ?? config.pending;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium border ${classes}`}
    >
      {label}
    </span>
  );
}
