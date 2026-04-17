import { all, run } from '../config/db.js';
import { decryptText, encryptText } from '../utils/crypto.js';
import { logError, logInfo } from '../utils/logger.js';

export async function listNotes(req, res, next) {
  try {
    const rows = await all(
      'SELECT id, content FROM notes WHERE user_id = ? ORDER BY id DESC',
      [req.session.userId],
    );

    const notes = rows.map((row) => {
      try {
        return { id: row.id, content: decryptText(row.content) };
      } catch (err) {
        logError('Failed to decrypt note', { noteId: row.id, userId: req.session.userId });
        return { id: row.id, content: '[Unable to decrypt note]' };
      }
    });

    return res.status(200).json({ notes });
  } catch (err) {
    return next(err);
  }
}

export async function createNote(req, res, next) {
  const { content } = req.body;

  try {
    const encrypted = encryptText(content);
    const result = await run('INSERT INTO notes (user_id, content) VALUES (?, ?)', [
      req.session.userId,
      encrypted,
    ]);

    logInfo('Note created', { userId: req.session.userId, noteId: result.id });

    return res.status(201).json({
      message: 'Note created',
      note: { id: result.id, content },
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteNote(req, res, next) {
  const noteId = Number.parseInt(req.params.id, 10);

  try {
    const result = await run('DELETE FROM notes WHERE id = ? AND user_id = ?', [
      noteId,
      req.session.userId,
    ]);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Note not found' });
    }

    logInfo('Note deleted', { userId: req.session.userId, noteId });

    return res.status(200).json({ message: 'Note deleted' });
  } catch (err) {
    return next(err);
  }
}
