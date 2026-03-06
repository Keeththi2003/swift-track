interface Props {
  status: string;
}

const statusConfig: Record<string, { bg: string; text: string }> = {
  PENDING: { bg: "bg-yellow-500/15 border-yellow-500/30", text: "text-yellow-400" },
  CONFIRMED: { bg: "bg-blue-500/15 border-blue-500/30", text: "text-blue-400" },
  PROCESSING: { bg: "bg-cyan-500/15 border-cyan-500/30", text: "text-cyan-400" },
  DISPATCHED: { bg: "bg-purple-500/15 border-purple-500/30", text: "text-purple-400" },
  IN_TRANSIT: { bg: "bg-indigo-500/15 border-indigo-500/30", text: "text-indigo-400" },
  DELIVERED: { bg: "bg-emerald-500/15 border-emerald-500/30", text: "text-emerald-400" },
  CANCELLED: { bg: "bg-slate-500/15 border-slate-500/30", text: "text-slate-400" },
  FAILED: { bg: "bg-red-500/15 border-red-500/30", text: "text-red-400" },
  CREATED: { bg: "bg-slate-500/15 border-slate-500/30", text: "text-slate-300" },
  PICKED_UP: { bg: "bg-orange-500/15 border-orange-500/30", text: "text-orange-400" },
  OUT_FOR_DELIVERY: { bg: "bg-violet-500/15 border-violet-500/30", text: "text-violet-400" },
};

export default function StatusBadge({ status }: Props) {
  const config = statusConfig[status] ?? {
    bg: "bg-slate-500/15 border-slate-500/30",
    text: "text-slate-400",
  };

  return (
    <span
      className={`inline-flex px-2.5 py-0.5 text-[11px] font-semibold rounded-full border ${config.bg} ${config.text}`}
    >
      {status?.replace(/_/g, " ")}
    </span>
  );
}