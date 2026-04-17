import { Router } from 'express';
import { body } from 'express-validator';
import { login, logout, me, register } from '../controllers/authController.js';
import { handleValidationErrors } from '../middleware/validation.js';

const router = Router();

const usernameRule = body('username')
  .trim()
  .isLength({ min: 3, max: 30 })
  .withMessage('Username must be 3-30 characters long')
  .matches(/^[a-zA-Z0-9_]+$/)
  .withMessage('Username can only contain letters, numbers, and underscores');

const passwordRule = body('password')
  .isLength({ min: 8, max: 72 })
  .withMessage('Password must be 8-72 characters long')
  .matches(/[A-Z]/)
  .withMessage('Password must include an uppercase letter')
  .matches(/[a-z]/)
  .withMessage('Password must include a lowercase letter')
  .matches(/[0-9]/)
  .withMessage('Password must include a number');

router.post('/register', [usernameRule, passwordRule, handleValidationErrors], register);
router.post('/login', [usernameRule, body('password').notEmpty(), handleValidationErrors], login);
router.post('/logout', logout);
router.get('/me', me);

export default router;
