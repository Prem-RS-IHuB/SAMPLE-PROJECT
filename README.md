# E-Commerce Order & Checkout API

Sample **Express.js + Vitest** REST API used for automated **CI/CD Failure Log Triage** and **Multi-Environment API Drift** demos.

## Stack

- **Runtime:** Node.js `>=20.0.0` (ES Modules)
- **Framework:** Express 4
- **Testing:** Vitest + Supertest

## API Endpoints

### Public (Unprotected)
| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Service health, environment, and version |
| `POST` | `/api/auth/login` | Exchange credentials for a `Bearer` token |
| `GET` | `/api/products` | List products (supports `?category=peripherals`) |
| `GET` | `/api/products/:sku` | Get single product schema by SKU |

### Auth-Protected (`Authorization: Bearer <token>`)
| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/auth/me` | Return authenticated user profile |
| `GET` | `/api/products/inventory/summary` | Inventory totals and low-stock SKUs |
| `GET` | `/api/orders` | List orders for the authenticated user |
| `POST` | `/api/orders` | Validate cart, reserve inventory, apply promo codes, create order |
| `GET` | `/api/orders/:id` | Retrieve a confirmed order by ID |

### Demo Credentials
- Customer: `buyer@example.com` / `password123`
- Admin: `admin@example.com` / `admin123`

## Running Locally & with Docker Drift Manager

```bash
npm install
cp .env.example .env

# Single instance on http://0.0.0.0:3001 (reachable via host.docker.internal:3001/*)
npm start

# Multi-environment mode: DEV (4001), STAGE (4002), PROD (4003)
npm run start:envs

# Reverse-proxy gateway on http://0.0.0.0:8080 (/dev/*, /stage/*, /prod/*, /backend/*)
npm run start:gateway
```

## Lint & Tests

```bash
npm run lint
npm test
```

> Note: Payment webhook verification requires `PAYMENT_WEBHOOK_SECRET` in `.env` or CI secrets.
