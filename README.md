# RoleGuard API
**Live Demo:** https://roleguard-api.onrender.com/
**A Role-Based Inventory Management REST API built with Node.js, Express.js, and MongoDB.**

RoleGuard is a backend-focused project designed to demonstrate secure authentication, role-based access control (RBAC), and structured inventory management through a RESTful API.

It uses JWT-based authentication and three distinct user roles — Admin, Manager, and Staff — each with clearly defined permissions.

## Key Features

- **JWT Authentication:** Secure user authentication with configurable token expiration.
- **Role-Based Access Control:** Separate permissions for Admin, Manager, and Staff.
- **Secure Password Storage:** Passwords are hashed using bcryptjs.
- **Inventory Management:** Create, read, update, and delete inventory items based on user permissions.
- **Pagination & Search:** Efficiently retrieve inventory records with pagination and search support.
- **Login Rate Limiting:** Helps protect the authentication endpoint from excessive login attempts.
- **MongoDB Integration:** Persistent data storage using MongoDB and Mongoose.
- **Seed Script:** Easily populate the database with demo users and inventory records.
- **Browser Dashboard:** A minimal interface for checking API health, testing authentication, and exploring protected endpoints.
- **Postman Collection:** Ready-to-use API collection for endpoint testing.

## Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API framework |
| MongoDB | Database |
| Mongoose | MongoDB object modeling |
| JSON Web Token | Authentication |
| bcryptjs | Password hashing |
| dotenv | Environment configuration |
| express-rate-limit | Login rate limiting |

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js 18 or newer
- npm
- MongoDB (local instance or MongoDB Atlas)

### 1. Clone the Repository

```bash
git clone https://github.com/Samiul-Islam-dev/roleguard-api.git
cd roleguard-api
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root using `.env.example` as a reference.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_unique_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=*
```

Replace the placeholder values with your own configuration. Use a unique JWT secret of at least 32 characters.

### 4. Seed the Database

```bash
npm run seed
```

This command creates the demo accounts and sample inventory records.

### 5. Start the Development Server

```bash
npm run dev
```

The API will be available at:

```text
http://localhost:5000
```

Open this URL in your browser to access the built-in dashboard.

For production mode:

```bash
npm start
```

## User Roles & Permissions

RoleGuard uses three roles with different levels of access.

| Permission | Admin | Manager | Staff |
|---|:---:|:---:|:---:|
| Login & View Profile | ✓ | ✓ | ✓ |
| View Inventory | ✓ | ✓ | ✓ |
| Create Inventory | ✓ | ✓ | ✗ |
| Update Inventory | ✓ | ✓ | ✗ |
| Delete Inventory | ✓ | ✗ | ✗ |

## API Endpoints

All API routes use the following base path:

```text
/api/v1
```

| Method | Endpoint | Access |
|---|---|---|
| GET | `/health` | Public |
| POST | `/auth/login` | Public |
| GET | `/auth/me` | Authenticated |
| GET | `/items` | All Roles |
| GET | `/items/:id` | All Roles |
| POST | `/items` | Admin, Manager |
| PATCH | `/items/:id` | Admin, Manager |
| DELETE | `/items/:id` | Admin |

The login endpoint is protected with rate limiting.

## Authentication Example

### Login

**POST** `/api/v1/auth/login`

Request body:

```json
{
  "email": "admin@roleguard.dev",
  "password": "AdminPass123!"
}
```

A successful login returns a JWT token.

Use that token when accessing protected endpoints:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Create an Inventory Item

**POST** `/api/v1/items`

Example request:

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

Only Admin and Manager accounts can create inventory items.

## Demo Accounts

The seed script creates the following accounts:

| Role | Email | Password |
|---|---|---|
| Admin | admin@roleguard.dev | AdminPass123! |
| Manager | manager@roleguard.dev | ManagerPass123! |
| Staff | staff@roleguard.dev | StaffPass123! |

**Important:** These are public demo credentials intended only for local testing. Never use them for a real production environment.

## Testing with Postman

A Postman collection is included in the repository.

1. Open Postman.
2. Import `postman/RoleGuard-API.postman_collection.json`.
3. Set the `baseUrl` variable to your API URL.
4. Log in using one of the demo accounts.
5. Add the returned JWT to the collection's `token` variable.
6. Test the available endpoints and role permissions.

## Deployment on Render

RoleGuard can be deployed as a Render Web Service.

1. Push the repository to GitHub.
2. Create a new Web Service on Render.
3. Connect your GitHub repository.
4. Configure the following commands:

**Build Command**

```bash
npm install
```

**Start Command**

```bash
npm start
```

5. Add the required environment variables in Render:

```env
NODE_ENV=production
MONGO_URI=your_production_mongodb_uri
JWT_SECRET=your_new_production_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=your_allowed_origin
```

6. Configure MongoDB Atlas Network Access to allow connections from your deployment environment.
7. Run the seed script against the production database only if demo data is needed.

Do not deploy with the public demo credentials or development secrets.

## Project Notes

- Built with JavaScript ES Modules.
- No TypeScript is used.
- The dashboard stores its bearer token in page memory rather than localStorage.
- Refreshing the dashboard clears the in-memory token.
- Inventory endpoints require authentication.
- The login rate limiter allows up to 10 requests per 15-minute window per client IP by default.
- The health endpoint provides a lightweight process-level health check.

## Author

**Samiul Islam**

GitHub: [@Samiul-Islam-dev](https://github.com/Samiul-Islam-dev)

---

*RoleGuard API — Access, clearly defined.*
