import type { FormEvent } from 'react';
import type { Note } from '../types';

type Props = {
  username?: string;
  noteInput: string;
  notes: Note[];
  onNoteInputChange: (value: string) => void;
  onCreateNote: (event: FormEvent) => Promise<void>;
  onDeleteNote: (id: number) => Promise<void>;
  onLogout: () => Promise<void>;
};

function NotesPage({
  username,
  noteInput,
  notes,
  onNoteInputChange,
  onCreateNote,
  onDeleteNote,
  onLogout,
}: Props) {
  return (
    <section className="vault-card notes-card">
      <div className="action-row notes-header-row">
        <div>
          <p className="eyebrow">Encrypted workspace</p>
          <h1>Your Secure Notes</h1>
        </div>
        <button className="btn-muted" type="button" onClick={() => void onLogout()}>
          Logout
        </button>
      </div>

      <p className="subtitle">Signed in as {username}</p>

      <form className="note-form" onSubmit={onCreateNote}>
        <label className="field">
          New Note
          <textarea
            value={noteInput}
            onChange={(e) => onNoteInputChange(e.target.value)}
            rows={4}
            maxLength={2000}
            required
          />
        </label>
        <button className="btn-primary" type="submit">Save Note</button>
      </form>

      <section className="notes-section">
        <div className="action-row notes-list-head">
          <h2>Stored Notes</h2>
          <span className="count-chip">{notes.length} total</span>
        </div>
        {notes.length === 0 ? <p>No notes yet.</p> : null}
        <ul className="note-list">
          {notes.map((note) => (
            <li key={note.id}>
              <p>{note.content}</p>
              <button className="btn-danger" type="button" onClick={() => void onDeleteNote(note.id)}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      </section>
    </section>
  );
}

export default NotesPage;
