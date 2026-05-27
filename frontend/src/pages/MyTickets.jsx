import { useEffect, useState } from "react";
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

function Badge({ className, children }) {
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}>{children}</span>;
}

export default function MyTickets() {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    getTickets(filter)
      .then((response) => setTickets(response.data || []))
      .catch((err) => setError(err.response?.data?.message || "Could not load tickets."))
      .finally(() => setLoading(false));
  }, [filter]);

  const filters = [
    { label: "All", value: "" },
    { label: "Open", value: "Open" },
    { label: "In Progress", value: "In Progress" },
    { label: "Resolved", value: "Resolved" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-950">My Tickets</h1>
          <p className="mt-1 text-sm text-gray-500">Track your submitted requests and current status.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              className={`rounded-md px-3 py-2 text-sm font-semibold transition ${
                filter === item.value ? "bg-brand-600 text-white" : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              }`}
              key={item.label}
              onClick={() => setFilter(item.value)}
              type="button"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {error ? <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        {loading ? <p className="px-4 py-8 text-center text-sm text-gray-500">Loading tickets...</p> : null}
        {!loading && tickets.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-gray-500">No tickets found.</p>
        ) : null}
        {!loading && tickets.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Created</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((ticket) => (
                  <tr
                    className="cursor-pointer border-b border-gray-100 last:border-0 hover:bg-blue-50/60"
                    key={ticket.id}
                    onClick={() => navigate(`/tickets/${ticket.id}`)}
                  >
                    <td className="px-4 py-3 font-semibold text-gray-950">#{ticket.id}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{ticket.title}</td>
                    <td className="px-4 py-3">
                      <Badge className={priorityClasses[ticket.priority] || "bg-gray-100 text-gray-800"}>{ticket.priority}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={statusClasses[ticket.status] || "bg-gray-100 text-gray-800"}>{ticket.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{ticket.category_name || "-"}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {ticket.created_at ? new Date(ticket.created_at).toLocaleString() : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </div>
  );
}
