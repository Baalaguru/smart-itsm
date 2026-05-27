const styles = {
  open: "bg-white text-stone-700 border-stone-300",
  in_progress: "bg-blue-100 text-blue-800 border-blue-200",
  waiting: "bg-yellow-100 text-yellow-900 border-yellow-200",
  resolved: "bg-teal-100 text-teal-800 border-teal-200",
  closed: "bg-stone-200 text-stone-700 border-stone-300",
};

const labels = {
  open: "Open",
  in_progress: "In progress",
  waiting: "Waiting",
  resolved: "Resolved",
  closed: "Closed",
};

export default function StatusBadge({ status }) {
  const value = status || "open";
  return (
    <span className={`rounded-full border px-2 py-1 text-xs font-semibold ${styles[value] || styles.open}`}>
      {labels[value] || value}
    </span>
  );
}
