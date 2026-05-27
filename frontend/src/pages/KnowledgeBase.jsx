import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { searchKB } from "../api/client.js";

function tagList(tags) {
  return (tags || "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export default function KnowledgeBase() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setLoading(true);
      setError("");
      searchKB(query)
        .then((response) => setArticles(response.data || []))
        .catch((err) => setError(err.response?.data?.message || "Could not search knowledge base."))
        .finally(() => setLoading(false));
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [query]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-950">Knowledge Base</h1>
          <p className="mt-1 text-sm text-gray-500">Search known fixes, runbooks, and service desk guidance.</p>
        </div>
        <input
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-950 shadow-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 sm:w-80"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search articles"
          type="search"
          value={query}
        />
      </header>

      {error ? <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      {loading ? <p className="text-sm text-gray-500">Searching articles...</p> : null}

      {!loading && articles.length === 0 ? (
        <p className="rounded-lg border border-gray-200 bg-white px-4 py-8 text-center text-sm text-gray-500 shadow-sm">
          No knowledge base articles found.
        </p>
      ) : null}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {!loading && articles.map((article) => (
          <button
            className="rounded-lg border border-gray-200 bg-white p-4 text-left shadow-sm transition hover:border-brand-600 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-brand-600 focus:ring-offset-2"
            key={article.id}
            onClick={() => navigate(`/kb/${article.id}`)}
            type="button"
          >
            <h2 className="text-base font-bold text-gray-950">{article.title}</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {tagList(article.tags).map((tag) => (
                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-brand-600" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
          </button>
        ))}
      </section>
    </div>
  );
}
