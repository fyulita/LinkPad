import { Navigate, Route, Routes } from "react-router-dom";
import EnvironmentBanner from "./components/EnvironmentBanner";
import { AuthProvider, useAuth } from "./lib/auth";
import Login from "./routes/Login";
import NotesList from "./routes/NotesList";
import NoteDetail from "./routes/NoteDetail";
import AddNote from "./routes/AddNote";

function AppRoutes() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="screen">
        <main className="content">
          <p className="muted">Loading session...</p>
        </main>
      </div>
    );
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<Navigate to="/" replace />} />
      <Route path="/" element={<NotesList />} />
      <Route path="/add-note" element={<AddNote />} />
      <Route path="/note/:id" element={<NoteDetail />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <>
      <EnvironmentBanner />
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </>
  );
}
