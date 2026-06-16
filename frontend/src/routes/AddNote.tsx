import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiPostApi } from "../lib/api";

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

export default function AddNote() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      navigate(`/note/${createdNote.id}`);
    } catch {
      setError("No se pudo crear la nota.");
      setIsSaving(false);
    }
  }

  return (
    <div className="screen">
      <header className="topbar topbar-row">
        <Link className="back-link" to="/">
          ←
        </Link>
        <h1 className="title">Nueva nota</h1>
      </header>
      <main className="content">
        {error && <p className="error">{error}</p>}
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
              rows={10}
              placeholder="Escribí una nota simple..."
            />
          </label>
          <button className="button" type="submit" disabled={isSaving}>
            {isSaving ? "Guardando..." : "Crear nota"}
          </button>
        </form>
      </main>
    </div>
  );
}
