# RoleGuard API

A Node.js REST API demonstrating JWT authentication and role-based access control (RBAC) with three roles: `admin`, `manager`, and `staff`.

## Features

- ES Modules; no TypeScript.
- Express API with Mongoose and MongoDB.
- Password hashing using bcryptjs.
- JWT authentication with configurable expiry.
- Role middleware for route-level authorization.
- Inventory CRUD with pagination and search.
- Login rate limiting.
- Idempotent seed script with three demo accounts and ten inventory records.
- Minimal browser console at `/`.

## Requirements

- Node.js 18 or newer
- MongoDB database (local or MongoDB Atlas)

## Setup

```bash
npm install
```

Copy `.env.example` to `.env`, then replace the MongoDB username/password and set a unique JWT secret of at least 32 characters.

```bash
npm run seed
npm run dev
```

The API runs at `http://localhost:5000`. Open that address for the web console.

For production:

```bash
npm start
```

## Environment variables

| Variable | Description | Example |
|---|---|---|
| `PORT` | HTTP port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb+srv://.../roleguard` |
| `JWT_SECRET` | Private signing secret; minimum 32 characters | Generate a unique random value |
| `JWT_EXPIRES_IN` | JWT lifetime | `7d` |
| `CLIENT_URL` | Allowed CORS origin, or `*` for open development CORS | `https://your-frontend.example` |

Generate a secret locally with:

```bash
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Never commit `.env`. `.env.example` contains placeholders and is safe to commit. If a real database password has been shared or committed, rotate it in MongoDB Atlas and update the deployment environment.

## Deploying on Render

1. Push this repository to GitHub.
2. In Render, create a **Web Service** and connect the repository.
3. Set **Build Command** to `npm install`.
4. Set **Start Command** to `npm start`.
5. Add these environment variables in Render's Environment tab:
   - `NODE_ENV=production`
   - `MONGO_URI` = your production MongoDB connection string
   - `JWT_SECRET` = a unique random secret (at least 32 characters)
   - `JWT_EXPIRES_IN=7d`
   - `CLIENT_URL` = your frontend's exact origin, such as `https://your-app.example`
   - `PORT` is supplied by Render; the app also defaults to `5000`.
6. Ensure your MongoDB Atlas Network Access settings allow connections from your deployment environment.
7. Run `npm run seed` once against the production database if you want demo data. Do not use demo passwords for real users.

## Demo accounts

After `npm run seed`:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@roleguard.dev` | `AdminPass123!` |
| Manager | `manager@roleguard.dev` | `ManagerPass123!` |
| Staff | `staff@roleguard.dev` | `StaffPass123!` |

These are public demo credentials. Do not use them for a real deployment; remove or change demo accounts before production use.

## RBAC matrix

| Capability | Admin | Manager | Staff |
|---|:---:|:---:|:---:|
| Login / view own profile | Yes | Yes | Yes |
| List and view inventory | Yes | Yes | Yes |
| Create inventory item | Yes | Yes | No |
| Update inventory item | Yes | Yes | No |
| Delete inventory item | Yes | No | No |

## API endpoints

Base path: `/api/v1`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Health check |
| `POST` | `/auth/login` | Public, rate limited | Authenticate and receive JWT |
| `GET` | `/auth/me` | Authenticated | Current user |
| `GET` | `/items` | Any authenticated role | List items; supports `page`, `limit`, `search` |
| `GET` | `/items/:id` | Any authenticated role | Get one item |
| `POST` | `/items` | Admin, Manager | Create item |
| `PATCH` | `/items/:id` | Admin, Manager | Update item |
| `DELETE` | `/items/:id` | Admin | Delete item |

### Login request

```http
POST /api/v1/auth/login
Content-Type: application/json
```

```json
{
  "email": "admin@roleguard.dev",
  "password": "AdminPass123!"
}
```

Use the returned token on protected endpoints:

```http
Authorization: Bearer YOUR_JWT
```

### Create item request

```json
{
  "name": "Desk Lamp",
  "sku": "RG-2001",
  "description": "Adjustable LED desk lamp",
  "category": "Office",
  "quantity": 10,
  "unitPrice": 32.5
}
```

## Postman

Import `postman/RoleGuard-API.postman_collection.json`. Set `baseUrl` and paste the login token into the collection's `token` variable.

## Notes

- The browser console keeps its bearer token in page memory only. Refreshing the page clears it; it does not use `localStorage`.
- Authentication is required for all inventory endpoints.
- The login limiter allows up to 10 requests per 15-minute window per client IP by default.
- The health endpoint is a lightweight process-level check. Database connection failures stop the process during startup.
