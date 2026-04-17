import { Router } from 'express';

const router = Router();

router.get('/csrf-token', (req, res) => {
  res.status(200).json({ csrfToken: req.csrfToken() });
});

router.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

export default router;
