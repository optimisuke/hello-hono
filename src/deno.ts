import { createApp } from './app.tsx';

const app = createApp();
const port = Number((typeof Deno !== 'undefined' ? Deno.env.get('PORT') : undefined) ?? 3000);

console.log(`Listening on http://localhost:${port}`);

Deno.serve({ port }, app.fetch);
