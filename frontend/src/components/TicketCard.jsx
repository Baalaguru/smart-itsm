import { CalendarClock, UserRound } from "lucide-react";
import PriorityBadge from "./PriorityBadge.jsx";
import StatusBadge from "./StatusBadge.jsx";

export default function TicketCard({ ticket, actions }) {
  return (
    <article className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-stone-500">#{ticket.id}</span>
            <PriorityBadge priority={ticket.priority} />
            <StatusBadge status={ticket.status} />
          </div>
          <h3 className="mt-2 text-base font-semibold text-ink">{ticket.title}</h3>
          <p className="mt-1 line-clamp-2 text-sm text-stone-600">{ticket.description}</p>
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
      </div>
      <div className="mt-4 grid gap-2 border-t border-stone-100 pt-3 text-xs text-stone-600 sm:grid-cols-3">
        <span>{ticket.category}</span>
        <span className="inline-flex items-center gap-1">
          <UserRound size={14} />
          {ticket.assignee?.name || "Unassigned"}
        </span>
        <span className="inline-flex items-center gap-1">
          <CalendarClock size={14} />
          {new Date(ticket.updated_at).toLocaleString()}
        </span>
      </div>
    </article>
  );
}
