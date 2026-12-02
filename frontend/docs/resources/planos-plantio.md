# Planos de plantio

Branch: `feat/frontend-planos-plantio-integration`, based on the authentication
branch after merging current `main`. Merge the authentication branch first.

The home directory now links to `/desafios-otimizacao/planos-plantio`.
The directory accepts a plot ID for generation or a saved plan ID for lookup.

| Backend operation                                            | Next.js page                                             | Same-origin handler                           |
| ------------------------------------------------------------ | -------------------------------------------------------- | --------------------------------------------- |
| `POST /desafios-otimizacao/planos-plantio/talhoes/:talhaoId` | `/desafios-otimizacao/planos-plantio/talhoes/[talhaoId]` | `POST /api/planos-plantio/talhoes/[talhaoId]` |
| `GET /desafios-otimizacao/planos-plantio/:id`                | `/desafios-otimizacao/planos-plantio/[id]`               | `GET /api/planos-plantio/[id]`                |

Generation requires an explicit submit and opens the saved plan returned by the
backend. It does not create a planting or reserve water. Details render the saved
recommendation, not a calculation in the browser. Pending, request failures and
backend statuses are surfaced; only transient failures offer retry. Creation is
never automatically retried, since the backend has no idempotency contract.

The backend still requires JWT and both `fazendas:visualizar` and `plantios:listar`.
Browsing pages remains open with `AUTH_REQUIRED=false`; data operations use the
HttpOnly session cookie. Without one, they show a sign-in message. No fake token,
user or backend authorization bypass is provided. Login remains available when
needed. Configure `BACKEND_URL` as described in the authentication setup.

Tests verify endpoint paths, cookie forwarding, origin validation, IDs, backend
errors, successful responses, navigation and saved recommendation rendering.
They mock backend responses; they do not claim a new live database verification.

All 85 current backend routes now have frontend page definitions across 24
resources. Other entity pages remain scaffolds and require their own integration
branches. The final design system is still deferred.
