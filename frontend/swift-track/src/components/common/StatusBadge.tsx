interface Props {
  status: string;
}

export default function StatusBadge({ status }: Props) {
  const colors: Record<string, string> = {
    CREATED: "bg-slate-700",
    IN_TRANSIT: "bg-indigo-600",
    DELIVERED: "bg-emerald-600",
    FAILED: "bg-red-600",
  };

  return (
    <span
      className={`px-3 py-1 text-xs rounded-full text-white ${colors[status]}`}
    >
      {status}
    </span>
  );
}