import { Navigate, Route, Routes } from "react-router-dom";
import Login from "./routes/Login";
import NotesList from "./routes/NotesList";
import NoteDetail from "./routes/NoteDetail";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<NotesList />} />
      <Route path="/note/:id" element={<NoteDetail />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

