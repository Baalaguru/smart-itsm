const styles = {
  low: "bg-emerald-100 text-emerald-800 border-emerald-200",
  medium: "bg-sky-100 text-sky-800 border-sky-200",
  high: "bg-amber-100 text-amber-900 border-amber-200",
  critical: "bg-rose-100 text-rose-800 border-rose-200",
};

export default function PriorityBadge({ priority }) {
  const label = priority || "medium";
  return (
    <span className={`rounded-full border px-2 py-1 text-xs font-semibold ${styles[label] || styles.medium}`}>
      {label}
    </span>
  );
}
