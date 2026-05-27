import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { createTicket, searchKB } from "../api/client.js";

export default function NewTicket() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [urgency, setUrgency] = useState("Medium");
  const [impact, setImpact] = useState("Individual");
  const [suggestions, setSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdTicket, setCreatedTicket] = useState(null);

  useEffect(() => {
    const query = title.trim();
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }

    const timeout = window.setTimeout(async () => {
      setLoadingSuggestions(true);
      try {
        const response = await searchKB(query);
        setSuggestions((response.data || []).slice(0, 3));
      } catch {
        setSuggestions([]);
      } finally {
        setLoadingSuggestions(false);
      }
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [title]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setCreatedTicket(null);
    setSubmitting(true);

    try {
      const response = await createTicket({ title, description, urgency, impact });
      setCreatedTicket(response.data);
      setTitle("");
      setDescription("");
      setUrgency("Medium");
      setImpact("Individual");
      setSuggestions([]);
    } catch (err) {
      setError(err.response?.data?.message || "Could not create ticket.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-950">New Ticket</h1>
        <p className="mt-1 text-sm text-gray-500">Describe the issue and Smart ITSM will route it automatically.</p>
      </div>

      <form className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm" onSubmit={handleSubmit}>
        <div className="grid gap-5">
          <div>
            <label className="block text-sm font-medium text-gray-700" htmlFor="title">
              Title
            </label>
            <input
              className="mt-2 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-950 shadow-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
              id="title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
              type="text"
            />
          </div>

          <section className="rounded-md border border-blue-100 bg-blue-50 p-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-blue-950">Search Knowledge Base</h2>
              {loadingSuggestions ? <span className="text-xs text-blue-700">Searching...</span> : null}
            </div>
            <div className="mt-3 space-y-2">
              {suggestions.map((article) => (
                <Link
                  className="block rounded-md bg-white px-3 py-2 text-sm font-medium text-brand-600 shadow-sm hover:text-blue-800"
                  key={article.id}
                  to={`/knowledge?article=${article.id}`}
                >
                  {article.title}
                </Link>
              ))}
              {title.trim().length >= 2 && !loadingSuggestions && suggestions.length === 0 ? (
                <p className="text-sm text-blue-700">No matching articles yet.</p>
              ) : null}
            </div>
          </section>

          <div>
            <label className="block text-sm font-medium text-gray-700" htmlFor="description">
              Description
            </label>
            <textarea
              className="mt-2 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-950 shadow-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
              id="description"
              rows={4}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              required
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700" htmlFor="urgency">
                Urgency
              </label>
              <select
                className="mt-2 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-950 shadow-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
                id="urgency"
                value={urgency}
                onChange={(event) => setUrgency(event.target.value)}
              >
                {["Low", "Medium", "High"].map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700" htmlFor="impact">
                Impact
              </label>
              <select
                className="mt-2 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-950 shadow-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
                id="impact"
                value={impact}
                onChange={(event) => setImpact(event.target.value)}
              >
                {["Individual", "Department", "Organization"].map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {error ? <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
        {createdTicket ? (
          <div className="mt-4 rounded-md bg-green-50 px-3 py-2 text-sm text-green-800">
            Ticket #{createdTicket.id} created successfully.{" "}
            <Link className="font-semibold underline" to="/tickets">View My Tickets</Link>
          </div>
        ) : null}

        <button
          className="mt-6 rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
          disabled={submitting}
          type="submit"
        >
          {submitting ? "Submitting..." : "Submit Ticket"}
        </button>
      </form>
    </div>
  );
}
