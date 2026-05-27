import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getKBArticle } from "../api/client.js";

function tagList(tags) {
  return (tags || "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export default function KBArticleDetail() {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getKBArticle(id)
      .then((response) => setArticle(response.data))
      .catch((err) => setError(err.response?.data?.message || "Could not load article."))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <p className="text-sm text-gray-500">Loading article...</p>;
  }

  if (error) {
    return <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>;
  }

  if (!article) {
    return <p className="text-sm text-gray-500">Article not found.</p>;
  }

  return (
    <article className="mx-auto max-w-3xl rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <Link className="text-sm font-semibold text-brand-600 hover:text-blue-800" to="/knowledge">
        Back to Knowledge Base
      </Link>
      <h1 className="mt-4 text-3xl font-bold text-gray-950">{article.title}</h1>
      <div className="mt-4 flex flex-wrap gap-2">
        {tagList(article.tags).map((tag) => (
          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-brand-600" key={tag}>
            {tag}
          </span>
        ))}
      </div>
      <time className="mt-4 block text-sm text-gray-500">
        {article.created_at ? new Date(article.created_at).toLocaleString() : ""}
      </time>
      <div className="mt-6 whitespace-pre-line text-sm leading-7 text-gray-700">
        {article.content}
      </div>
    </article>
  );
}
