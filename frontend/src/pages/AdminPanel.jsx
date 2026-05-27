import { useEffect, useMemo, useState } from "react";
import { getAnalytics, getTechAnalytics } from "../api/client.js";

function MetricCard({ label, value, danger }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-semibold text-gray-500">{label}</p>
      <p className={`mt-3 text-4xl font-bold ${danger ? "text-red-700" : "text-gray-950"}`}>{value ?? 0}</p>
    </div>
  );
}

function BarChart({ title, data }) {
  const entries = Object.entries(data || {});
  const max = Math.max(...entries.map(([, count]) => count), 1);

  return (
    <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-bold text-gray-950">{title}</h2>
      <div className="mt-4 space-y-3">
        {entries.map(([label, count]) => {
          const width = `${Math.round((count / max) * 100)}%`;
          return (
            <div className="grid grid-cols-[120px_1fr_44px] items-center gap-3" key={label}>
              <span className="truncate text-sm font-medium text-gray-700">{label}</span>
              <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                <div className="h-full rounded-full bg-brand-600" style={{ width }} />
              </div>
              <span className="text-right text-sm font-semibold text-gray-900">{count}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function AdminPanel() {
  const [tab, setTab] = useState("overview");
  const [analytics, setAnalytics] = useState(null);
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    const request = tab === "overview" ? getAnalytics() : getTechAnalytics();
    request
      .then((response) => {
        if (tab === "overview") {
          setAnalytics(response.data);
        } else {
          setTechnicians(response.data || []);
        }
      })
      .catch((err) => setError(err.response?.data?.message || "Could not load admin data."))
      .finally(() => setLoading(false));
  }, [tab]);

  const metrics = useMemo(() => {
    return [
      { label: "Total Tickets", value: analytics?.total_tickets },
      { label: "Open Tickets", value: analytics?.open_tickets },
      { label: "Resolved Tickets", value: analytics?.resolved_tickets },
      { label: "Critical Tickets", value: analytics?.critical_tickets, danger: true },
    ];
  }, [analytics]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-950">Admin Panel</h1>
          <p className="mt-1 text-sm text-gray-500">Operational health, ticket mix, and technician load.</p>
        </div>
        <div className="inline-flex rounded-md border border-gray-300 bg-white p-1 shadow-sm">
          {["overview", "technicians"].map((item) => (
            <button
              className={`rounded px-3 py-1.5 text-sm font-semibold capitalize ${
                tab === item ? "bg-brand-600 text-white" : "text-gray-600 hover:bg-gray-100"
              }`}
              key={item}
              onClick={() => setTab(item)}
              type="button"
            >
              {item === "overview" ? "Overview" : "Technicians"}
            </button>
          ))}
        </div>
      </header>

      {error ? <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      {loading ? <p className="text-sm text-gray-500">Loading admin data...</p> : null}

      {!loading && tab === "overview" && analytics ? (
        <div className="space-y-6">
          <section className="grid gap-4 sm:grid-cols-2">
            {metrics.map((metric) => (
              <MetricCard key={metric.label} {...metric} />
            ))}
          </section>

          <div className="grid gap-6 xl:grid-cols-2">
            <BarChart title="Tickets by Status" data={analytics.tickets_by_status} />
            <BarChart title="Tickets by Priority" data={analytics.tickets_by_priority} />
          </div>

          <section className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-100 px-4 py-3">
              <h2 className="text-base font-bold text-gray-950">Recent Tickets</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Title</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Priority</th>
                  </tr>
                </thead>
                <tbody>
                  {(analytics.recent_tickets || []).map((ticket) => (
                    <tr className="border-t border-gray-100" key={ticket.id}>
                      <td className="px-4 py-3 font-semibold text-gray-950">#{ticket.id}</td>
                      <td className="px-4 py-3 text-gray-800">{ticket.title}</td>
                      <td className="px-4 py-3 text-gray-600">{ticket.status}</td>
                      <td className="px-4 py-3 text-gray-600">{ticket.priority}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : null}

      {!loading && tab === "technicians" ? (
        <section className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Total Assigned</th>
                  <th className="px-4 py-3">Resolved</th>
                  <th className="px-4 py-3">Pending</th>
                  <th className="px-4 py-3">Progress</th>
                </tr>
              </thead>
              <tbody>
                {technicians.map((technician) => {
                  const ratio = technician.total_assigned
                    ? Math.round((technician.resolved / technician.total_assigned) * 100)
                    : 0;
                  return (
                    <tr className="border-t border-gray-100" key={technician.id}>
                      <td className="px-4 py-3 font-semibold text-gray-950">{technician.full_name}</td>
                      <td className="px-4 py-3 text-gray-700">{technician.total_assigned}</td>
                      <td className="px-4 py-3 text-gray-700">{technician.resolved}</td>
                      <td className="px-4 py-3 text-gray-700">{technician.pending}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-2 w-32 overflow-hidden rounded-full bg-gray-100">
                            <div className="h-full rounded-full bg-green-500" style={{ width: `${ratio}%` }} />
                          </div>
                          <span className="w-10 text-sm font-semibold text-gray-700">{ratio}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
