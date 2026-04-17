import app from './app.js';
import { initDb } from './config/db.js';
import { config } from './config/env.js';
import { logError, logInfo } from './utils/logger.js';

async function startServer() {
  try {
    await initDb();

    app.listen(config.port, () => {
      logInfo(`Secure Notes Vault API running on port ${config.port}`);
    });
  } catch (err) {
    logError('Failed to start server', { message: err.message });
    process.exit(1);
  }
}

startServer();
