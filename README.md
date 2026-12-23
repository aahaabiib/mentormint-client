# MentorMint | One-to-one mentoring
Students need a clear time, price and outcome before committing to a private call. Mentors publish individual hours, students book and review them, and administrators manage roles, access and sandbox payments.

## Assessment links — replace before submission
- Client URL and repository — pending
- API URL and repository — pending
- Disposable admin login — admin@mint.example / [enter test-only demo password before assessment]
- Mentor — mentor1@mint.example • Student — student@mint.example. Provide test passwords in the form. Never publish service secrets.

## Run locally
Use Node 24. In server copy .env.example to .env. Set MongoDB URI and DB_NAME, a random 48-byte hex JWT_SECRET and two different disposable ADMIN_PASSWORD and SEED_PASSWORD values (12–72 bytes). Run npm ci, npm run seed once, npm test, then npm run dev. Port 5000. In client copy .env.example to .env.local, run npm ci and npm run dev. Port 3000. Use npm run build for production. Each repo contains its own lockfile.

## Integration
Use the same Google web client ID in both examples. Add both client origins to Google. Use sandbox store credentials on the server only. Use public HTTPS origins without trailing slashes for SERVER_URL and CLIENT_URL. Set NEXT_PUBLIC_API_URL to the API origin and rebuild. Register POST /payment/ipn with the sandbox. Verify returned transaction, BDT amount, risk and status on the server. Test on a disposable database. Never use real financial data.

## Architecture
Next.js App Router, React JSX, CSS, Express, MongoDB driver via mongoose.mongo, Zod, bcryptjs, JWT and Google ID verification. GET /sessions supports q, category, page, sort (low, high, soon). Each session is one fixed hour. Keeping booking state on the same document allows an atomic open-to-pending update. A unique owner/time index prevents duplicate listings. Payment verification unlocks mentor approval, meeting sharing and completion. Only the booking student can review a completed call. Services and reviews each support full CRUD. Pending holds require manual reconciliation after unsuccessful payments.

The JWT is stored in localStorage for refresh persistence and easy cross-origin Bearer requests. This exposes it to injected scripts. The API verifies expiry and reads the current role and block flag from MongoDB. Signing out clears the browser copy but does not revoke another copy before the eight-hour expiry. For production, add revocation, stronger session isolation, rate limits and automated payment recovery.

## Checks
npm test in server checks payment matching. smoke.js uses a simulated gateway, alters demo records and blocks the demo student. Run only once on a fresh disposable local DB with DB_NAME=mint_test, MONGO_URI=mongodb://127.0.0.1:27017 and the same seed variables after seeding. Run node smoke.js. Never use the assessment database for this check.
