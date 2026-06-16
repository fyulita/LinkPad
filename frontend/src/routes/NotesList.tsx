import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiGetApi, apiPostApi } from "../lib/api";

type Note = {
  id: number;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
};

type NotePayload = {
  title: string;
  content: string;
};

export default function NotesList() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("El título es obligatorio.");
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const createdNote = await apiPostApi<Note, NotePayload>("notes/", {
        title: trimmedTitle,
        content
      });
      setNotes((currentNotes) => [createdNote, ...currentNotes]);
      setTitle("");
      setContent("");
    } catch {
      setError("No se pudo crear la nota.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="screen">
      <header className="topbar">
        <h1 className="title">LinkPad</h1>
      </header>
      <main className="content">
        <form className="card" onSubmit={handleSubmit}>
          <label className="field">
            <span className="label">Título</span>
            <input
              className="input"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={200}
              placeholder="Nueva nota"
            />
          </label>
          <label className="field">
            <span className="label">Contenido</span>
            <textarea
              className="textarea"
              value={content}
              onChange={(event) => setContent(event.target.value)}
              rows={6}
              placeholder="Escribí una nota simple..."
            />
          </label>
          <button className="button" type="submit" disabled={isSaving}>
            {isSaving ? "Guardando..." : "Crear nota"}
          </button>
        </form>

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
      </main>
    </div>
  );
}
