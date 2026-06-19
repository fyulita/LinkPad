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

function formatTimestamp(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

function getTimestampLabel(note: Note) {
  const createdAt = new Date(note.created_at).getTime();
  const updatedAt = new Date(note.updated_at).getTime();
  const label = Math.abs(updatedAt - createdAt) < 1000 ? "Created" : "Updated";
  return `${label} ${formatTimestamp(note.updated_at)}`;
}

function getContentLines(content: string) {
  return content.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
}

function getNoteTitle(note: Note) {
  return getContentLines(note.content)[0] ?? note.title ?? "Untitled note";
}

function getSecondLinePreview(content: string) {
  return getContentLines(content)[1] ?? "";
}

export default function NotesList() {
  const { logout } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiGetApi<Note[]>("notes/")
      .then((data) => {
        setNotes(data);
        setError(null);
      })
      .catch(() => setError("Could not load notes."))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="screen">
      <header className="topbar topbar-split">
        <div className="topbar-actions">
          <button className="icon-button" type="button" aria-label="User profile">
            <svg className="user-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
              <path d="M4 21a8 8 0 0 1 16 0H4Z" />
            </svg>
          </button>
          <button className="ghost-button" type="button" onClick={logout}>
            Log out
          </button>
        </div>
        <Link className="header-add-button" to="/add-note" aria-label="Create note">
          +
        </Link>
      </header>
      <main className="content">
        {error && <p className="error">{error}</p>}
        {isLoading && <p className="muted">Loading notes...</p>}

        {!isLoading && notes.length === 0 && (
          <p className="muted">No notes yet.</p>
        )}

        <section className="notes-list" aria-label="Notes">
          {notes.map((note) => (
            <Link className="note-item" key={note.id} to={`/note/${note.id}`}>
              <strong>{getNoteTitle(note)}</strong>
              <span className="note-meta">{getTimestampLabel(note)}</span>
              {getSecondLinePreview(note.content) && (
                <span className="note-preview">{getSecondLinePreview(note.content)}</span>
              )}
            </Link>
          ))}
        </section>
      </main>
    </div>
  );
}
