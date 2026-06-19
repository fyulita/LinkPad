import { FocusEvent, FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiDeleteApi, apiGetApi, apiPostApi, apiPutApi } from "../lib/api";

type NoteShare = {
  id: number;
  username: string;
  can_edit: boolean;
  created_at: string;
  updated_at: string;
};

type Note = {
  id: number;
  owner_username: string;
  is_owner: boolean;
  can_edit: boolean;
  shares: NoteShare[];
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
};

type NotePayload = {
  content: string;
};

type SharePayload = {
  username: string;
  can_edit?: boolean;
};

type UserSuggestion = {
  id: number;
  username: string;
  display_name: string;
};

function getNoteTitle(note: Note) {
  return note.content.split(/\r?\n/).find((line) => line.trim())?.trim() ?? note.title ?? "Untitled note";
}

function ShareIcon() {
  return (
    <svg className="action-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8.6 10.8 15.4 7" />
      <path d="M8.6 13.2 15.4 17" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="6" r="3" />
      <circle cx="18" cy="18" r="3" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg className="action-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 20h4l10.5-10.5a2.8 2.8 0 0 0-4-4L4 16v4Z" />
      <path d="m13.5 6.5 4 4" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg className="action-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16" />
      <path d="M9 7V5h6v2" />
      <path d="M7 7l1 13h8l1-13" />
      <path d="M10 11v5" />
      <path d="M14 11v5" />
    </svg>
  );
}

function keepEditorVisible(event: FocusEvent<HTMLTextAreaElement>) {
  const textarea = event.currentTarget;

  window.setTimeout(() => {
    const topbarHeight = document.querySelector<HTMLElement>(".topbar")?.offsetHeight ?? 0;
    const textareaTop = textarea.getBoundingClientRect().top + window.scrollY;

    textarea.scrollTop = 0;
    window.scrollTo({
      top: Math.max(0, textareaTop - topbarHeight - 12),
      behavior: "smooth"
    });
  }, 250);
}

export default function NoteDetail() {
  const params = useParams();
  const navigate = useNavigate();
  const [note, setNote] = useState<Note | null>(null);
  const [content, setContent] = useState("");
  const [shareUsername, setShareUsername] = useState("");
  const [shareCanEdit, setShareCanEdit] = useState(false);
  const [userSuggestions, setUserSuggestions] = useState<UserSuggestion[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!params.id) {
      setError("Invalid note.");
      setIsLoading(false);
      return;
    }

    apiGetApi<Note>(`notes/${params.id}/`)
      .then((data) => {
        setNote(data);
        setContent(data.content);
        setError(null);
      })
      .catch(() => setError("Could not load the note."))
      .finally(() => setIsLoading(false));
  }, [params.id]);

  useEffect(() => {
    const shouldLockScroll = isShareModalOpen || isDeleteModalOpen;
    if (!shouldLockScroll) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    const previousPosition = document.body.style.position;
    const previousTop = document.body.style.top;
    const previousWidth = document.body.style.width;
    const scrollY = window.scrollY;

    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = "100%";

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.position = previousPosition;
      document.body.style.top = previousTop;
      document.body.style.width = previousWidth;
      window.scrollTo(0, scrollY);
    };
  }, [isShareModalOpen, isDeleteModalOpen]);

  useEffect(() => {
    if (!isShareModalOpen) {
      return;
    }

    const timeout = window.setTimeout(() => {
      apiGetApi<{ users: UserSuggestion[] }>(`auth/users/?q=${encodeURIComponent(shareUsername)}`)
        .then((data) => setUserSuggestions(data.users))
        .catch(() => setUserSuggestions([]));
    }, 150);

    return () => window.clearTimeout(timeout);
  }, [isShareModalOpen, shareUsername]);

  function startEditing() {
    if (!note || !note.can_edit) {
      return;
    }
    setContent(note.content);
    setMessage(null);
    setError(null);
    setIsEditing(true);
  }

  function cancelEditing() {
    if (!note) {
      return;
    }
    setContent(note.content);
    setIsEditing(false);
    setError(null);
  }

  function openShareModal() {
    setShareUsername("");
    setShareCanEdit(false);
    setError(null);
    setMessage(null);
    setIsShareModalOpen(true);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!params.id) {
      return;
    }

    if (!content.trim()) {
      setError("Content is required.");
      return;
    }

    setIsSaving(true);
    setMessage(null);
    setError(null);

    try {
      const updatedNote = await apiPutApi<Note, NotePayload>(`notes/${params.id}/`, { content });
      setNote(updatedNote);
      setContent(updatedNote.content);
      setIsEditing(false);
      setMessage("Note saved.");
    } catch {
      setError("Could not save the note.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!params.id || isDeleting || !note?.is_owner) {
      return;
    }

    setIsDeleting(true);
    setMessage(null);
    setError(null);

    try {
      await apiDeleteApi(`notes/${params.id}/`);
      navigate("/");
    } catch {
      setError("Could not delete the note.");
      setIsDeleting(false);
      setIsDeleteModalOpen(false);
    }
  }

  async function handleShare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!params.id || !note?.is_owner) {
      return;
    }

    const username = shareUsername.trim();
    if (!username) {
      setError("Username is required.");
      return;
    }

    setIsSharing(true);
    setMessage(null);
    setError(null);

    try {
      const updatedNote = await apiPostApi<Note, SharePayload>(`notes/${params.id}/share/`, {
        username,
        can_edit: shareCanEdit
      });
      setNote(updatedNote);
      setShareUsername("");
      setShareCanEdit(false);
      setIsShareModalOpen(false);
      setMessage("Note shared.");
    } catch {
      setError("Could not share the note.");
    } finally {
      setIsSharing(false);
    }
  }

  async function handleUnshare(username: string) {
    if (!params.id || !note?.is_owner || isSharing) {
      return;
    }

    setIsSharing(true);
    setMessage(null);
    setError(null);

    try {
      const updatedNote = await apiPostApi<Note, { username: string }>(
        `notes/${params.id}/unshare/`,
        { username }
      );
      setNote(updatedNote);
      setMessage("Access removed.");
    } catch {
      setError("Could not remove access.");
    } finally {
      setIsSharing(false);
    }
  }

  return (
    <div className="screen">
      <header className="topbar topbar-split">
        <Link className="back-link" to="/">
          ←
        </Link>
        <div className="topbar-actions">
          {note?.is_owner && (
            <button className="icon-button" type="button" onClick={openShareModal} aria-label="Share note">
              <ShareIcon />
            </button>
          )}
          {note?.can_edit && (
            <button className="icon-button" type="button" onClick={startEditing} aria-label="Edit note">
              <EditIcon />
            </button>
          )}
          {note?.is_owner && (
            <button
              className="icon-button danger-icon-button"
              type="button"
              onClick={() => setIsDeleteModalOpen(true)}
              aria-label="Delete note"
            >
              <TrashIcon />
            </button>
          )}
        </div>
      </header>
      <main className="content editor-content">
        {isLoading && <p className="muted">Loading note...</p>}
        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}

        {!isLoading && note && !isEditing && (
          <article className="card note-detail">
            <p>{note.content || "No content."}</p>
          </article>
        )}

        {!isLoading && note && isEditing && (
          <form className="card editor-card" onSubmit={handleSave}>
            <label className="field">
              <span className="label">Note</span>
              <textarea
                className="textarea note-editor"
                value={content}
                onChange={(event) => setContent(event.target.value)}
                rows={14}
                onFocus={keepEditorVisible}
              />
            </label>
            <div className="actions-row">
              <button className="button" type="submit" disabled={isSaving || isDeleting}>
                {isSaving ? "Saving..." : "Save"}
              </button>
              <button
                className="button secondary-button"
                type="button"
                onClick={cancelEditing}
                disabled={isSaving || isDeleting}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </main>

      {isShareModalOpen && note?.is_owner && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => {
            if (!isSharing) {
              setIsShareModalOpen(false);
            }
          }}
        >
          <section
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-note-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="share-note-title">Share note</h2>
            <form onSubmit={handleShare}>
              <label className="field">
                <span className="label">Username</span>
                <input
                  className="input"
                  value={shareUsername}
                  onChange={(event) => setShareUsername(event.target.value)}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck="false"
                  placeholder="username"
                  list="user-suggestions"
                  autoFocus
                />
                <datalist id="user-suggestions">
                  {userSuggestions.map((user) => (
                    <option key={user.id} value={user.username}>
                      {user.display_name}
                    </option>
                  ))}
                </datalist>
              </label>
              <label className="checkbox-field">
                <input
                  type="checkbox"
                  checked={shareCanEdit}
                  onChange={(event) => setShareCanEdit(event.target.checked)}
                />
                <span>Allow editing</span>
              </label>
              <div className="actions-row">
                <button
                  className="button secondary-button"
                  type="button"
                  onClick={() => setIsShareModalOpen(false)}
                  disabled={isSharing}
                >
                  Cancel
                </button>
                <button className="button" type="submit" disabled={isSharing}>
                  {isSharing ? "Sharing..." : "Share"}
                </button>
              </div>
            </form>

            <div className="share-list compact-share-list">
              <h3>Shared with</h3>
              {note.shares.length === 0 && <p className="muted">This note is not shared.</p>}
              {note.shares.map((share) => (
                <div className="share-item" key={share.id}>
                  <div>
                    <strong>{share.username}</strong>
                    <span>{share.can_edit ? "Can edit" : "Read only"}</span>
                  </div>
                  <button
                    className="ghost-button"
                    type="button"
                    onClick={() => handleUnshare(share.username)}
                    disabled={isSharing}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {isDeleteModalOpen && note?.is_owner && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => {
            if (!isDeleting) {
              setIsDeleteModalOpen(false);
            }
          }}
        >
          <section
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-note-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="delete-note-title">Delete note?</h2>
            <p className="muted">This action cannot be undone.</p>
            <div className="actions-row">
              <button
                className="button secondary-button"
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button className="button danger-button" type="button" onClick={handleDelete} disabled={isDeleting}>
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
