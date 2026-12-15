import { createApp } from './app.js';
import { connectPool } from './pool.js';
import { listenHost, sharedAuth } from './standard/auth.js';
import { accessFromEnv } from './user-scope.js';

const pool = connectPool(process.env['DATABASE_URL']);
const port = Number(process.env['PORT'] ?? 3104);
// The shared sign-in guards /api; without it the API listens on 127.0.0.1 only (project-standards#866, #898).
const auth = sharedAuth();
const host = listenHost(auth !== undefined);
// Who may use the API while the database role does not keep users apart (#323); refuses to start without OWNER_USER_ID.
const access = auth ? await accessFromEnv(pool) : undefined;
const server = createApp(pool, {
  auth,
  access,
  toolsPublicKey: process.env['AI_TOOLS_PUBLIC_KEY'],
  meSummaryToken: process.env['ME_SUMMARY_TOKEN'],
}).listen(port, host, () => {
  // #141: one line that says where the API really listens and whether the sign-in guards it.
  const address = server.address();
  const bound = address && typeof address === 'object' ? address : { address: host, port };
  console.log(
    JSON.stringify({
      event: 'api_listening',
      host: bound.address,
      port: bound.port,
      signIn: auth !== undefined,
    }),
  );
});
process.on('SIGTERM', () =>
  server.close(() => {
    void pool.end();
  }),
);
