import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { addComment, getTicket, updateTicketStatus } from "../api/client.js";
import { useAuth } from "../App.jsx";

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

const statuses = ["Open", "Assigned", "In Progress", "Resolved", "Closed"];

function Badge({ className, children }) {
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}>{children}</span>;
}

function DetailItem({ label, value }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase text-gray-500">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-gray-900">{value || "-"}</dd>
    </div>
  );
}

export default function TicketDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [commentBody, setCommentBody] = useState("");
  const [status, setStatus] = useState("Open");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function loadTicket() {
    setLoading(true);
    setError("");
    getTicket(id)
      .then((response) => {
        setTicket(response.data);
        setStatus(response.data.status || "Open");
      })
      .catch((err) => setError(err.response?.data?.message || "Could not load ticket."))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadTicket();
  }, [id]);

  async function submitComment(event) {
    event.preventDefault();
    if (!commentBody.trim()) return;

    await addComment(id, commentBody.trim());
    setCommentBody("");
    loadTicket();
  }

  async function submitStatus(event) {
    event.preventDefault();
    const response = await updateTicketStatus(id, status);
    setTicket((current) => ({ ...current, ...response.data }));
  }

  const canUpdateStatus =
    user?.role === "technician" && ticket?.assignee_name && ticket.assignee_name === user.full_name;

  if (loading) {
    return <p className="text-sm text-gray-500">Loading ticket...</p>;
  }

  if (error) {
    return <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>;
  }

  if (!ticket) {
    return <p className="text-sm text-gray-500">Ticket not found.</p>;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-gray-500">Ticket #{ticket.id}</p>
            <h1 className="mt-1 text-2xl font-bold text-gray-950">{ticket.title}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge className={priorityClasses[ticket.priority] || "bg-gray-100 text-gray-800"}>{ticket.priority}</Badge>
            <Badge className={statusClasses[ticket.status] || "bg-gray-100 text-gray-800"}>{ticket.status}</Badge>
          </div>
        </div>

        <p className="mt-5 whitespace-pre-line text-sm leading-6 text-gray-700">{ticket.description}</p>

        <dl className="mt-6 grid gap-4 border-t border-gray-100 pt-5 sm:grid-cols-2 lg:grid-cols-3">
          <DetailItem label="Category" value={ticket.category_name} />
          <DetailItem label="Created by" value={ticket.creator_name} />
          <DetailItem label="Assigned to" value={ticket.assignee_name} />
          <DetailItem label="Urgency" value={ticket.urgency} />
          <DetailItem label="Impact" value={ticket.impact} />
          <DetailItem label="Created" value={ticket.created_at ? new Date(ticket.created_at).toLocaleString() : "-"} />
        </dl>
      </section>

      {canUpdateStatus ? (
        <form className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm sm:flex-row sm:items-end" onSubmit={submitStatus}>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700" htmlFor="status">
              Update status
            </label>
            <select
              className="mt-2 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-950 shadow-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
              id="status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              {statuses.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>
          <button className="rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700" type="submit">
            Update
          </button>
        </form>
      ) : null}

      <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-gray-950">Comments</h2>
        <div className="mt-4 space-y-3">
          {(ticket.comments || []).length === 0 ? (
            <p className="text-sm text-gray-500">No comments yet.</p>
          ) : (
            ticket.comments.map((comment) => (
              <article className="rounded-md border border-gray-100 bg-gray-50 p-3" key={comment.id}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-gray-900">{comment.author_name || "Unknown"}</p>
                  <time className="text-xs text-gray-500">
                    {comment.created_at ? new Date(comment.created_at).toLocaleString() : ""}
                  </time>
                </div>
                <p className="mt-2 whitespace-pre-line text-sm text-gray-700">{comment.body}</p>
              </article>
            ))
          )}
        </div>

        <form className="mt-5 space-y-3" onSubmit={submitComment}>
          <label className="block text-sm font-medium text-gray-700" htmlFor="comment">
            Add comment
          </label>
          <textarea
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-950 shadow-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
            id="comment"
            rows={3}
            value={commentBody}
            onChange={(event) => setCommentBody(event.target.value)}
          />
          <button className="rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700" type="submit">
            Add Comment
          </button>
        </form>
      </section>
    </div>
  );
}
