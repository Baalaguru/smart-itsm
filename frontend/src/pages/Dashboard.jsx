import { AlertTriangle, CheckCircle2, Clock3, FileText } from "lucide-react";
import { useEffect, useState } from "react";
import api from "../api/client.js";
import PriorityBadge from "../components/PriorityBadge.jsx";
import StatusBadge from "../components/StatusBadge.jsx";

const statIcons = [FileText, Clock3, CheckCircle2, AlertTriangle];

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/analytics/summary"), api.get("/tickets")])
      .then(([summaryRes, ticketRes]) => {
        setSummary(summaryRes.data);
        setTickets(ticketRes.data.tickets.slice(0, 5));
      })
      .catch((err) => setError(err.response?.data?.error || "Dashboard failed to load"));
  }, []);

  if (error) {
    return <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>;
  }

  const totals = summary?.totals || {};
  const stats = [
    ["Tickets", totals.tickets || 0],
    ["Open", totals.open_tickets || 0],
    ["Resolved", totals.resolved_tickets || 0],
    ["Articles", totals.knowledge_articles || 0],
  ];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-ink">Dashboard</h1>
        <p className="mt-1 text-sm text-stone-500">Queue health and recent ITSM activity.</p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([label, value], index) => {
          const Icon = statIcons[index];
          return (
            <div className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm" key={label}>
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-stone-600">{label}</p>
                <Icon className="text-moss" size={20} />
              </div>
              <p className="mt-3 text-3xl font-bold text-ink">{value}</p>
            </div>
          );
        })}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_0.8fr]">
        <div className="rounded-lg border border-stone-200 bg-white shadow-sm">
          <div className="border-b border-stone-100 px-4 py-3">
            <h2 className="text-base font-bold text-ink">Recent tickets</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="table-head">
                <tr>
                  <th className="px-4 py-3">Ticket</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Assignee</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((ticket) => (
                  <tr className="border-b border-stone-100 last:border-0" key={ticket.id}>
                    <td className="px-4 py-3 font-semibold text-ink">{ticket.title}</td>
                    <td className="px-4 py-3"><PriorityBadge priority={ticket.priority} /></td>
                    <td className="px-4 py-3"><StatusBadge status={ticket.status} /></td>
                    <td className="px-4 py-3 text-stone-600">{ticket.assignee?.name || "Unassigned"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
          <h2 className="text-base font-bold text-ink">Priority mix</h2>
          <div className="mt-4 space-y-3">
            {Object.entries(summary?.by_priority || {}).map(([priority, count]) => (
              <div className="flex items-center justify-between border-b border-stone-100 pb-2" key={priority}>
                <PriorityBadge priority={priority} />
                <span className="text-sm font-bold text-ink">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
