import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiGetApi } from "../lib/api";
import { useAuth } from "../lib/auth";

type Note = {
  id: number;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
};

export default function NotesList() {
  const { user, logout } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiGetApi<Note[]>("notes/")
      .then((data) => {
        setNotes(data);
        setError(null);
      })
      .catch(() => setError("No se pudieron cargar las notas."))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="screen">
      <header className="topbar topbar-split">
        <div>
          <h1 className="title">LinkPad</h1>
          <p className="topbar-subtitle">{user?.display_name}</p>
        </div>
        <button className="ghost-button" type="button" onClick={logout}>
          Salir
        </button>
      </header>
      <main className="content">
        {error && <p className="error">{error}</p>}
        {isLoading && <p className="muted">Cargando notas...</p>}

        {!isLoading && notes.length === 0 && (
          <p className="muted">Todavía no hay notas.</p>
        )}

        <section className="notes-list" aria-label="Notas">
          {notes.map((note) => (
            <Link className="note-item" key={note.id} to={`/note/${note.id}`}>
              <strong>{note.title}</strong>
              {note.content && <span>{note.content}</span>}
            </Link>
          ))}
        </section>

        <Link className="fab" to="/add-note" aria-label="Crear nota">
          +
        </Link>
      </main>
    </div>
  );
}
