# fullstackopen-part3

Full Stack Open 2026 - Part 3

## Live Application

Production URL: https://fullstackopen-part3-eight.vercel.app

Contacts API: https://fullstackopen-part3-eight.vercel.app/api/persons

Info page: https://fullstackopen-part3-eight.vercel.app/info

## Local Development

Use Node.js 22 or later.

Install dependencies with `npm ci`.

Start the server with `npm start` or use `npm run dev` for automatic restarts.

Open http://localhost:3001/api/persons to view the contacts as JSON.

## Full-stack phonebook

The React client uses the same origin as the Express API. Run `npm run client` in a second terminal for Vite development with an API proxy to port 3001. Run `npm run build:ui` after frontend edits and commit the generated `phonebook.html` alongside the source. Restart Express to load the new bundle.

Set MONGODB_URI in a local .env file and in the deployment environment. Never commit credentials. Contacts are stored in MongoDB. This demo has no authentication. Use fictional data only.
