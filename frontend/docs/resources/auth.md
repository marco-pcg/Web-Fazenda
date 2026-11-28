# Authentication

See [authentication integration](../authentication.md) for setup, session behavior
and verification. The original endpoint contract remains in `features/auth/definition.ts`.

Public pages: `/auth/login`, `/auth/registro`.
Protected account page: `/auth/me`.
Next route handlers: `/api/auth/login`, `/api/auth/registro`, `/api/auth/me`,
`/api/auth/logout`. These proxy only auth operations, never arbitrary backend URLs.
