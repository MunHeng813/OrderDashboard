# Production Order Dashboard

A full-stack production order dashboard built for the SuDu AI Full Stack Developer pre-task. Users can create an account, manage production orders, and ask an AI assistant questions about the current production data.

## Live deployment

- **Frontend:** https://order-dashboard-beta-ashy.vercel.app
- **Backend API:** https://orderdashboard-uwer.onrender.com
- **Health endpoint:** https://orderdashboard-uwer.onrender.com/api/health

The frontend and backend URLs above were supplied for this project. The backend health endpoint returns `{ "status": "ok" }` when the API is available. Then use the frontend API to open the website.
Render's free tier puts the backend to sleep after 15 minutes of inactivity, taking ~30–50 seconds to wake up on the very first request.

## Features

- Register and log in with email and password.
- View production orders in a paginated dashboard.
- Create, edit, update, and delete orders.
- Validate product name, positive whole-number quantity, and due date.
- Enforce allowed status transitions: Pending → In Progress → Completed, with In Progress also allowed to return to Pending.
- Ask the AI assistant to find orders or summarize production totals and overdue work.
- Protect order and AI endpoints with JWT authentication.
- Apply request rate limits.

## Technology stack

### Frontend

- **Vue 3.5** with the Composition API and `<script setup>` for the single-page interface.
- **TypeScript 6** for typed components, API payloads, stores, and application logic.
- **Vite 8** for local development and production builds.
- **Pinia 4** for authentication, order, and AI-chat state.
- **Axios 1** for HTTP requests, timeouts, and bearer-token interceptors.

### Backend

- **Node.js** with **TypeScript 7**, using ECMAScript modules.
- **Express 5** for the REST API and middleware pipeline.
- **PostgreSQL** hosted on **Neon** for persistent relational data.
- **Drizzle ORM 0.45** and **Drizzle Kit** for typed queries, schema definitions, and SQL migrations.
- **Zod 4** for request and environment-variable validation.
- **JWT (`jsonwebtoken`)** for signed bearer-token sessions.
- **bcryptjs** for password hashing.
- **Helmet** for common HTTP security headers.
- **CORS** configured to allow the deployed frontend origin.
- **express-rate-limit** for API, authentication, and AI-chat request limits.

### AI integration

The backend calls a chat-completions API using an OpenAI-compatible request format. The provider URL, model, and API key are supplied through backend environment variables, so the implementation is not tied to a model name in source code.

### Hosting and infrastructure

- **Vercel** hosts the Vue/Vite frontend.
- **Render** hosts the Express API.
- **Neon** hosts the PostgreSQL database.

The frontend sends requests to the backend using `VITE_API_BASE_URL`. The backend allows the frontend origin through `CORS_ORIGIN`.

## AI assistant design

The AI assistant answers questions using production-order data returned by backend tools. The model does not receive direct database access and the current tools do not create, edit, or delete orders.

### Does this satisfy the brief’s AI feature?
Yes. This project implements a conversational production assistant instead: it can retrieve matching orders and summarize production totals and overdue orders. It is a distinct AI feature, and it is limited to read-only data access.

It does **not** calculate or persist a priority score, and the assistant cannot update orders. If a priority score is later required, it should be implemented as explicit business logic with documented inputs and tests rather than relying only on free-form model output.

## Authentication and data access
Registration validates credentials and stores a bcrypt password hash. Login verifies the password and returns a signed JWT. The frontend stores the token in `localStorage`; the Axios request interceptor attaches it as a bearer token. If the API returns 401, the frontend clears the stored token and expires the session.

Order and AI routes require authentication. In the current schema, production orders do not contain an owner or organization ID, and repository queries do not scope orders to the authenticated user. Therefore, all authenticated accounts currently share the same order dataset. This is a prototype assumption to revisit before using the application for multiple companies or tenants.

## Database
The database is PostgreSQL. Neon provides the hosted PostgreSQL service, while Drizzle provides typed access from the backend.

SQL migrations are stored in `backend/drizzle`. There is currently no seed script.

## Run locally

### Requirements
- Node.js **22.18 or later in the 22.x line**, or **24.12 or later**.
- npm.
- A PostgreSQL database, such as a Neon development database.

The project has separate frontend and backend packages; install dependencies in each directory.

### Backend setup
In PowerShell:

```powershell
cd backend
npm install
```

Create `backend/.env` with the following variables. Use your own local or Neon database URL and secrets; do not commit this file.

```dotenv
NODE_ENV=development
PORT=4000
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require
JWT_SECRET=replace-with-a-random-secret-at-least-32-characters
JWT_EXPIRES_IN=1h
BCRYPT_SALT_ROUNDS=12
CORS_ORIGIN=http://localhost:5173

AI_API_KEY=your-provider-api-key
AI_BASE_URL=https://your-openai-compatible-provider.example/v1
AI_MODEL=your-model-name
AI_MAX_TOKENS=800
```

`AI_BASE_URL` and `AI_MODEL` are required by environment validation. `AI_API_KEY` is optional at startup, but AI requests will return an unavailable response if it is not configured. The base URL should not include `/chat/completions`; the backend appends that path.

Apply the database migrations and start the API:

```powershell
npm run db:migrate
npm run dev
```

The API listens on `http://localhost:4000` by default. Check `http://localhost:4000/api/health` for the health response.

### Frontend setup
In another PowerShell terminal:

```powershell
cd frontend
npm install
```

Create `frontend/.env`:

```dotenv
VITE_API_BASE_URL=http://localhost:4000/api
```

Start the frontend:

```powershell
npm run dev
```

Open `http://localhost:5173`.

## Testing strategy
Automated tests use the existing Vitest toolchain in each package, so no additional test framework is needed. Run them from each package directory:

```powershell
cd backend
npm test
```

### What is covered
| Layer | File | What it proves |
| --- | --- | --- |
| Backend validation | `backend/tests/orders/orders.schema.test.ts` | Order creation rejects blank names, non-positive or fractional quantities, quantities above 1,000,000, malformed or non-existent due dates, and past due dates. Update requests must contain at least one known field. |
| Backend business logic | `backend/tests/orders/orders.service.test.ts` | Creation passes validated data to the repository. Status changes follow the allowed transition table and return 409 otherwise. Missing orders return 404. Pagination metadata is computed correctly. |

## Assumptions and limitations
- The application is a prototype for a single shared production-order dataset; account-level or tenant-level order isolation is not implemented.
- Authentication is required for order and AI endpoints, but the project does not include role-based permissions.
- The AI assistant is read-only and is not a priority-score engine.
- AI provider configuration must be supplied by the deployer. Provider/model availability and usage costs depend on that configuration.
- There is no seed-data command or platform deployment configuration file in the current repository.
- The current date is generated at request time for the AI system prompt and overdue-order summary.

## Stakeholder value
A shared production-order dashboard can reduce routine coordination work by giving manufacturing managers one place to review orders, update progress, and identify work that is due or overdue. The AI assistant makes existing order information easier to query in natural language and returns matching records alongside its summary. This supports SuDu AI’s goal of automating routine operations by reducing manual searching and status reporting; it is an assistive prototype and does not autonomously change production data.

## Summmary From Interviewee
With the help with AI tools, I built a production-order dashboard with Vue, Pinia, and TypeScript on the frontend, and an Express and PostgreSQL API on the backend. It supports authenticated order creation, editing, deletion, pagination, and status transitions. 

## AI Usage Log
DeepSeek, Gemini, ChatGPT

## Reference
Mainly on YouTube, some of the youtube creators share the source code for reference.

PERN Stack (with deployment): https://www.youtube.com/watch?v=y7kvxIQQxtQ&t=16476s
PERN Stack (with OpenAI chat) : https://www.youtube.com/watch?v=upo7BBbomoQ&t=6991s
Backend Course (JWT): https://www.youtube.com/watch?v=g09PoiCob4Y&t=8616s

and so on....