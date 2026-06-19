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
  content: string;
};

export default function AddNote() {
  const navigate = useNavigate();
  const [content, setContent] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!content.trim()) {
      setError("Content is required.");
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const createdNote = await apiPostApi<Note, NotePayload>("notes/", { content });
      navigate(`/note/${createdNote.id}`);
    } catch {
      setError("Could not create the note.");
      setIsSaving(false);
    }
  }

  return (
    <div className="screen">
      <header className="topbar topbar-row">
        <Link className="back-link" to="/">
          ←
        </Link>
        <h1 className="title">New note</h1>
      </header>
      <main className="content">
        {error && <p className="error">{error}</p>}
        <form className="card" onSubmit={handleSubmit}>
          <label className="field">
            <span className="label">Note</span>
            <textarea
              className="textarea note-editor"
              value={content}
              onChange={(event) => setContent(event.target.value)}
              rows={14}
              placeholder="First line becomes the note title..."
              autoFocus
            />
          </label>
          <button className="button" type="submit" disabled={isSaving}>
            {isSaving ? "Saving..." : "Create note"}
          </button>
        </form>
      </main>
    </div>
  );
}
