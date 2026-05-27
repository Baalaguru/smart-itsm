import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../App.jsx";

const linksByRole = {
  user: [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/tickets", label: "My Tickets" },
    { to: "/knowledge", label: "Knowledge Base" },
  ],
  technician: [
    { to: "/tech", label: "My Queue" },
    { to: "/knowledge", label: "Knowledge Base" },
  ],
  admin: [
    { to: "/admin", label: "Dashboard" },
    { to: "/admin", label: "Admin Panel" },
    { to: "/knowledge", label: "Knowledge Base" },
  ],
};

function normalizeRole(role) {
  return role === "tech" ? "technician" : role;
}

export default function Navbar() {
  const auth = useAuth();
  const navigate = useNavigate();
  const user = auth.user;
  const links = linksByRole[normalizeRole(user?.role)] || [];

  function handleLogout() {
    auth.logout();
    navigate("/login", { replace: true });
  }

  return (
    <header className="sticky top-0 z-40 h-14 border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4">
        <div className="shrink-0 text-base font-bold text-gray-950">Smart ITSM</div>

        <nav className="flex min-w-0 flex-1 justify-center gap-1 overflow-x-auto">
          {links.map((link) => (
            <NavLink
              className={({ isActive }) =>
                `whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition ${
                  isActive ? "bg-blue-50 text-brand-600" : "text-gray-600 hover:bg-gray-100 hover:text-gray-950"
                }`
              }
              key={`${link.to}-${link.label}`}
              to={link.to}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden max-w-40 truncate text-sm font-medium text-gray-700 sm:block">
            {user?.full_name}
          </span>
          <button
            className="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:ring-offset-2"
            onClick={handleLogout}
            type="button"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
