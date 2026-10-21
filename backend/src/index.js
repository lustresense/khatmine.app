import 'dotenv/config';
import { app } from './app.js';
import { env } from './config/env.js';

app.listen(env.port, () => {
  console.log(`[Khatmine Backend] Server listening on http://localhost:${env.port} (${env.nodeEnv})`);
});
