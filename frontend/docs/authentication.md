# Authentication integration

Branch: `feat/frontend-auth-integration`. No final visual design is introduced.

## Temporary open access

Authentication is optional by default (`AUTH_REQUIRED=false`). Workspace pages
are public, root rendering skips backend session checks, and the account page
shows an open-access state. Login/registration routes remain available. Set
`AUTH_REQUIRED=true` in `.env.local` and restart Next.js to restore session guards.
This switch does not bypass backend API permissions or invent an authenticated user.

## Run locally

Start the Nest backend with its PostgreSQL/Redis services and a configured
`JWT_SECRET`. Seed its `aluno` profile before registration. Then:

```sh
cd frontend
cp .env.example .env.local
npm ci
npm run dev -- --port 3001
```

`BACKEND_URL` is server-only and defaults to `http://127.0.0.1:3000`. Keep it
separate from the frontend port. Open `http://localhost:3001/auth/login`.
Production deployment requires HTTPS because session cookies use `Secure` in
production. Development uses an HttpOnly cookie over local HTTP.

## Flow

- `/auth/login` posts to the same-origin `/api/auth/login` route. Next forwards
  credentials to `POST /auth/login` and verifies the returned JWT with `GET
/auth/me` before setting the session cookie. The JWT is never returned to browser
  JavaScript or stored in localStorage.
- `/auth/registro` sends only `nome`, `email` and `senha`. The backend assigns its
  default profile. Registration success asks the user to sign in; it does not
  assume that a registration response contains a JWT.
- Root SSR restores the user and permissions into `ContextProvider`. The workspace
  route group and `/auth/me` require a backend-verified session. Auth screens are in
  the separate `(public)` route group; existing URLs are preserved.
- The session cookie is HttpOnly, SameSite=Lax, host-only and Secure in production.
  Its lifetime is capped at the backend JWT expiry and at one day. All auth
  responses disable caching. The backend verifies the JWT; reading `exp` locally
  is only for selecting the cookie lifetime, not for signature validation.
- Session controls revalidate on tab focus and once a minute while visible.
  A 401 clears the cookie and returns the user to login. Network/server failures
  show errors or allow retry without silently turning into a logout.
- Logout clears the cookie via same-origin `POST /api/auth/logout`. Mutating routes
  require a matching Origin header. Errors, duplicate email and rate limits are
  surfaced in the forms without redirecting away on failure.

## Boundaries

The backend exposes no refresh/revocation endpoint. Logout therefore clears the
browser session; it cannot revoke a JWT already copied elsewhere. Users sign in
again after the one-day token expires. Future entity requests must verify the
session server-side and enforce backend permissions; hiding a component or using
a layout guard is not an authorization boundary for API data.

The frontend registration route strips `perfil_id` and `turma_id`. The backend's
public `POST /auth/registro` still accepts those fields directly. Its role-assignment
policy needs hardening separately before public production use; this frontend
branch does not change backend behavior.

## Verification

`npm run check` runs lint, route types, TypeScript, all tests and production build.
Auth tests exercise UI flows and actual Next route handlers with mocked Nest
responses: credential rejection, cookies, session restoration, expiration,
origin protection, registration field filtering, duplicate emails, logout and
backend outages. They do not claim verification against a live database or real
user accounts.
