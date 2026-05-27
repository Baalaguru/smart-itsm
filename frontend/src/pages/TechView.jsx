import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getTickets } from "../api/client.js";

const priorityClasses = {
  Critical: "bg-red-100 text-red-800",
  High: "bg-orange-100 text-orange-800",
  Medium: "bg-yellow-100 text-yellow-800",
  Low: "bg-green-100 text-green-800",
};

const statusClasses = {
  Open: "bg-blue-100 text-blue-800",
  Assigned: "bg-purple-100 text-purple-800",
  "In Progress": "bg-yellow-100 text-yellow-800",
  Resolved: "bg-green-100 text-green-800",
  Closed: "bg-gray-100 text-gray-800",
};

const activeStatuses = new Set(["Open", "Assigned", "In Progress"]);

function Badge({ className, children }) {
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}>{children}</span>;
}

function TicketCard({ ticket, onClick }) {
  return (
    <button
      className="w-full rounded-lg border border-gray-200 bg-white p-4 text-left shadow-sm transition hover:border-brand-600 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-brand-600 focus:ring-offset-2"
      onClick={onClick}
      type="button"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-gray-500">Ticket #{ticket.id}</p>
          <h3 className="mt-1 text-base font-bold text-gray-950">{ticket.title}</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge className={priorityClasses[ticket.priority] || "bg-gray-100 text-gray-800"}>{ticket.priority}</Badge>
          <Badge className={statusClasses[ticket.status] || "bg-gray-100 text-gray-800"}>{ticket.status}</Badge>
        </div>
      </div>
      <div className="mt-4 grid gap-2 border-t border-gray-100 pt-3 text-sm text-gray-600 sm:grid-cols-2">
        <span>Reporter: {ticket.creator_name || "-"}</span>
        <span>Created: {ticket.created_at ? new Date(ticket.created_at).toLocaleString() : "-"}</span>
      </div>
    </button>
  );
}

export default function TechView() {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getTickets()
      .then((response) => setTickets(response.data || []))
      .catch((err) => setError(err.response?.data?.message || "Could not load assigned tickets."))
      .finally(() => setLoading(false));
  }, []);

  const grouped = useMemo(() => {
    const active = tickets.filter((ticket) => activeStatuses.has(ticket.status));
    const resolved = tickets.filter((ticket) => !activeStatuses.has(ticket.status));
    return { active, resolved };
  }, [tickets]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-950">My Queue</h1>
          <p className="mt-1 text-sm text-gray-500">Tickets assigned to you by Smart ITSM routing.</p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:w-64">
          <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
            <p className="text-xs font-semibold uppercase text-gray-500">Active</p>
            <p className="mt-1 text-2xl font-bold text-gray-950">{grouped.active.length}</p>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
            <p className="text-xs font-semibold uppercase text-gray-500">Resolved</p>
            <p className="mt-1 text-2xl font-bold text-gray-950">{grouped.resolved.length}</p>
          </div>
        </div>
      </header>

      {error ? <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      {loading ? <p className="text-sm text-gray-500">Loading queue...</p> : null}

      {!loading ? (
        <div className="grid gap-6 xl:grid-cols-2">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-gray-950">Active</h2>
            {grouped.active.length === 0 ? <p className="text-sm text-gray-500">No active tickets assigned.</p> : null}
            {grouped.active.map((ticket) => (
              <TicketCard key={ticket.id} ticket={ticket} onClick={() => navigate(`/tickets/${ticket.id}`)} />
            ))}
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-gray-950">Resolved/Closed</h2>
            {grouped.resolved.length === 0 ? <p className="text-sm text-gray-500">No resolved or closed tickets yet.</p> : null}
            {grouped.resolved.map((ticket) => (
              <TicketCard key={ticket.id} ticket={ticket} onClick={() => navigate(`/tickets/${ticket.id}`)} />
            ))}
          </section>
        </div>
      ) : null}
    </div>
  );
}
