import { Router } from 'express';
import { body, param } from 'express-validator';
import { createNote, deleteNote, listNotes } from '../controllers/noteController.js';
import { requireAuth } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validation.js';

const router = Router();

router.get('/', requireAuth, listNotes);

router.post(
  '/',
  [
    requireAuth,
    body('content')
      .trim()
      .isLength({ min: 1, max: 2000 })
      .withMessage('Note content must be 1-2000 characters long'),
    handleValidationErrors,
  ],
  createNote,
);

router.delete(
  '/:id',
  [requireAuth, param('id').isInt({ min: 1 }).withMessage('Invalid note id'), handleValidationErrors],
  deleteNote,
);

export default router;
