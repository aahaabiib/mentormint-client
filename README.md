# MentorMint | client

MentorMint helps students book one hour of focused help. A student can describe a specific problem before the call, then return to the dashboard for a meeting link and written feedback.

[Live app](https://mentormint-client.vercel.app/) · [API](https://mentormint-server.vercel.app/) · [Client source](https://github.com/aahaabiib/mentormint-client) · [Server source](https://github.com/aahaabiib/mentormint-server)

## Try the demo
Sign in at [MentorMint](https://mentormint-client.vercel.app/login). Test passwords are supplied privately in the assessment form. Use simulated payments only.

| Role | Test email | Password | What to try |
|---|---|---|---|
| Student | student@mint.example| AHaabiib@001 | Search by mentor, filter by topic, sort by fee, book a slot and review a completed session |
| Mentor | mentor1@mint.example | AHaabiib@001 | Publish an hour, edit an open listing, approve a paid session, share a Meet link and leave notes |
| Admin | admin@mint.example | aahaabiib@001 | Inspect transactions, change roles and block or unblock a disposable account |

## Booking lifecycle
A mentor publishes a fixed hour in Dhaka time. The first reservation changes an open slot to pending. Verified sandbox payment moves it to paid. The owning mentor approves it and later marks it completed. Only the booking student can post a review. Both listings and reviews support create, read, update and delete.

## Stack and access
Next.js App Router, React JSX, CSS and Lucide power the interface. The Express API uses MongoDB, Zod, bcryptjs, JWT, Google Identity Services and SSLCommerz Sandbox. New accounts start as students.

The browser stores an eight-hour JWT in localStorage so a refresh or a new tab keeps the session. The client sends a Bearer token. The API checks the signature, loads the current user and checks role and ownership. A block or role change takes effect on the next protected request. Injected JavaScript could read the token. Logout clears the local copy, but a copied token remains valid until expiry unless access is blocked.

## Run the client
Use Node 24 and start the companion API on port 5000. From this repository in PowerShell run

    npm ci
    Copy-Item .env.example .env.local

Set NEXT_PUBLIC_API_URL to http://localhost:5000 with no trailing slash. Set NEXT_PUBLIC_GOOGLE_CLIENT_ID to the same web client ID as the API and register http://localhost:3000 as a JavaScript origin. Run npm run dev and open http://localhost:3000. For production use npm run build then npm start. Set public values before building.

## Where to look
- app/Catalog.jsx owns the filters and requests six results per page. Filtering on the server keeps the result count and pagination consistent.
- app/shared.jsx attaches the token and preserves the requested path when sign-in is required.
- app/page.jsx handles authentication, session details and checkout.
- app/Dashboard.jsx presents the signed-in role's actions and statistics.

To test the return path, open a session in a signed-out window, choose Sign in to book and sign in as a student. The same session should reopen.
