import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { getMe } from "./api/client.js";
import Navbar from "./components/Navbar.jsx";
import AdminPanel from "./pages/AdminPanel.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import KBArticleDetail from "./pages/KBArticleDetail.jsx";
import KnowledgeBase from "./pages/KnowledgeBase.jsx";
import Login from "./pages/Login.jsx";
import MyTickets from "./pages/MyTickets.jsx";
import NewTicket from "./pages/NewTicket.jsx";
import TicketDetail from "./pages/TicketDetail.jsx";
import TechView from "./pages/TechView.jsx";

export const AuthContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}

function normalizeRole(role) {
  return role === "tech" ? "technician" : role;
}

function roleHome(role) {
  const normalizedRole = normalizeRole(role);
  if (normalizedRole === "admin") return "/admin";
  if (normalizedRole === "technician") return "/tech";
  return "/dashboard";
}

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("itsm_token"));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    getMe()
      .then((response) => setUser(response.data.user || response.data))
      .catch(() => {
        localStorage.removeItem("itsm_token");
        setToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, [token]);

  function login(tokenValue, userValue) {
    localStorage.setItem("itsm_token", tokenValue);
    setToken(tokenValue);
    setUser(userValue);
  }

  function logout() {
    localStorage.removeItem("itsm_token");
    setToken(null);
    setUser(null);
  }

  const value = useMemo(
    () => ({ user, token, login, logout, loading }),
    [user, token, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function PrivateRoute({ children, role }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <main className="grid min-h-screen place-items-center bg-panel text-sm text-stone-600">Loading Smart ITSM...</main>;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (role && normalizeRole(user.role) !== normalizeRole(role)) {
    return <Navigate to={roleHome(user.role)} replace />;
  }

  return children;
}

function HomeRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return <main className="grid min-h-screen place-items-center bg-panel text-sm text-stone-600">Loading Smart ITSM...</main>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={roleHome(user.role)} replace />;
}

function Shell({ children }) {
  return (
    <main className="min-h-screen bg-panel">
      <Navbar />
      <section className="mx-auto max-w-7xl px-4 py-6">{children}</section>
    </main>
  );
}

function ProtectedPage({ children, role }) {
  return (
    <PrivateRoute role={role}>
      <Shell>{children}</Shell>
    </PrivateRoute>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<ProtectedPage role="user"><Dashboard /></ProtectedPage>} />
      <Route path="/tickets/new" element={<ProtectedPage role="user"><NewTicket /></ProtectedPage>} />
      <Route path="/tickets" element={<ProtectedPage role="user"><MyTickets /></ProtectedPage>} />
      <Route path="/tickets/:id" element={<ProtectedPage><TicketDetail /></ProtectedPage>} />
      <Route path="/knowledge" element={<ProtectedPage><KnowledgeBase /></ProtectedPage>} />
      <Route path="/kb/:id" element={<ProtectedPage><KBArticleDetail /></ProtectedPage>} />
      <Route path="/tech" element={<ProtectedPage role="technician"><TechView /></ProtectedPage>} />
      <Route path="/admin" element={<ProtectedPage role="admin"><AdminPanel /></ProtectedPage>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
