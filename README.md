# Folio

Folio is a full-stack resume builder with a React/Vite client and an Express/MongoDB API.

The editor supports multiple education, experience, project, skill, and
achievement entries, structured repeatable rows in custom sections, editable
resume names, live accent-color customization, inline formatting with font and
text-color options, a document-wide font selector with Google Fonts support and
system fallbacks, links, border-drag section
reordering, and print-to-PDF pagination. Six seeded templates offer distinct
single- and two-column layouts; previews use instructional placeholder content.
Narrative fields can be polished with Groq-powered AI.

## Project structure

- `client/` — React application and Vite development server
- `server/` — Express API, MongoDB models, and seed script

## Run locally

Requirements: Node.js 20.19+ and MongoDB 6+.

1. Configure the API:

   ```sh
   cd server
   cp .env.example .env
   ```

   Set `DB_URL` to a running MongoDB instance, replace `JWT_SECRET` with a
   private random value, and set `GROQ_API_KEY` from your GroqCloud account.
   `GROQ_MODEL` optionally selects the chat model (defaults to
   `openai/gpt-oss-20b`).
   Restart the API after changing `.env`.

2. In a terminal, install and start the API:

   ```sh
   cd server
   npm install
   npm run dev
   ```

3. In another terminal, install and start the client:

   ```sh
   cd client
   npm install
   npm run dev
   ```

4. Open <http://localhost:5171>. The Vite development server forwards `/api`
   requests to the API on port 5000.

To populate the initial templates, run `npm run seed` from `server/` after
configuring MongoDB. For a production client build, run `npm run build` from
`client/`.

The API uses `PORT` (default `5000`), `FRONTEND_URL` (default
`http://localhost:5171`), `DB_URL`, `JWT_SECRET`, `JWT_EXPIRES`,
`COOKIE_EXPIRES`, `GROQ_API_KEY`, and optional `GROQ_MODEL`; see
`server/.env.example`.
