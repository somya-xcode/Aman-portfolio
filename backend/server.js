import { app } from './app.js';
import { checkSettings, host, port } from './config/settings.js';
import { connectDatabase, closeDatabase } from './config/database.js';
import { startMailWorker, stopMailWorker, previewMail } from './services/notifications.js';

let server,
  stopping = false;
async function stop() {
  if (stopping) return;
  stopping = true;
  if (server?.listening) await new Promise((resolve) => server.close(resolve));
  await stopMailWorker();
  await closeDatabase();
}
try {
  checkSettings();
  await connectDatabase();
  server = app.listen(port, host);
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  startMailWorker();
  console.log(
    `Portfolio API: http://${host}:${port} · MongoDB connected · ${previewMail ? 'local mail preview' : 'SMTP notifications'}`
  );
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
} catch (error) {
  console.error(
    'Startup failed:',
    error.message.replace(/mongodb(?:\+srv)?:\/\/\S+/gi, '[database URI]')
  );
  await stop();
  process.exitCode = 1;
}
