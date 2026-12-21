# cafeteria_x


A distributed microservices-based backend and frontend application for managing the operations of a modern cafeteria. Built with scalability, modularity, and message-driven communication in mind using RabbitMQ, NestJS, and Vite.

---

## Project Purpose

The **cafeteria_x** is a sample project designed to demonstrate the implementation of microservice architecture in a real-world scenario. It handles core cafeteria operations such as:

* Order placement and tracking
* Kitchen task management
* Billing and payment processing
* Notifications (email/SMS)
* User authentication

This project is intended to showcase how services can operate independently yet communicate efficiently via a message broker (RabbitMQ).

---

## Architecture Overview

The system follows a **microservices architecture**, where each domain (ordering, billing, etc.) is a separate service that communicates via **RabbitMQ**.

### Microservices:

| Project | Purpose | HTTP port / RabbitMQ queue | Database |
| --- | --- | --- | --- |
| `api-gateway` | Receives frontend API requests and forwards messages | `3002` | None directly |
| `users` | Registration and login | `users_queue`; no HTTP listener | MongoDB |
| `orders` | Orders | `3001` and `orders_queue` | PostgreSQL |
| `menu` | Kitchen and menu operations | `menu_queue`; no HTTP listener | MongoDB |
| `payments` | Payments and invoices | `payments_queue`; no HTTP listener | PostgreSQL |
| `notification-service` | Placeholder HTTP application | `3000` by default | None configured |
| `cafeteriax-backend` | Default NestJS "Hello World" application | `3000` by default | None configured |
| `frontend` | React/Vite application | `5173` in local development | Through the API gateway |

There is **one API gateway**, serving routes for the different backend services.
The root [package.json](package.json) contains the shared backend scripts and dependencies;
[nest-cli.json](nest-cli.json) lists the independently started NestJS applications.
The frontend has its own [package.json](frontend/package.json).

```text
Browser / React (:5173)
    -> HTTP API gateway (:3002)
    -> RabbitMQ (:5672)
    -> users / orders / menu / payments
    -> service database
```

For request/response operations, the service result returns through RabbitMQ and
the gateway to the browser. RabbitMQ transports messages; the service performs
the database operation.

---

## ⚙Tech Stack

### Frontend

* [Vite](https://vitejs.dev/)
* [React](https://reactjs.org/)
* [TypeScript](https://www.typescriptlang.org/)
* [Tailwind CSS](https://tailwindcss.com/)

### Backend

* [NestJS](https://nestjs.com/) (per microservice)
* [RabbitMQ](https://www.rabbitmq.com/) for inter-service communication
* [PostgreSQL](https://www.postgresql.org/)
* [MongoDB](https://www.mongodb.com/) ( for kitchen or event logs)

### Dev Tools

* Docker & Docker Compose
* Prisma (separate generated client per database service)
* ESLint and Prettier

---

---

## Getting Started

### 1. Install dependencies and configure databases

Install Node.js/npm and Docker with Docker Compose. Start Docker before running
the broker command below. MongoDB and PostgreSQL must be provisioned separately;
the supplied Compose file does not start either database.

From the project root, install backend and frontend dependencies:

```powershell
npm install
npm --prefix frontend install
```

Configure a `DATABASE_URL` for each database service in its own environment file:

| Environment file | Database | Prisma schema |
| --- | --- | --- |
| `apps/users/.env` | MongoDB | `apps/users/prisma/schema.prisma` |
| `apps/menu/.env` | MongoDB | `apps/menu/prisma/schema.prisma` |
| `apps/orders/.env` | PostgreSQL | `apps/orders/prisma/schema.prisma` |
| `apps/payments/.env` | PostgreSQL | `apps/payments/prisma/schema.prisma` |

Use connection details for your own databases. Keep environment files out of
version control. Each service needs its generated Prisma client before startup.
Run the following from the project root; each generation command runs inside
the service directory so its `.env` is available:

```powershell
Set-Location apps/users
npx prisma generate --schema prisma/schema.prisma
Set-Location ../menu
npx prisma generate --schema prisma/schema.prisma
Set-Location ../orders
npx prisma generate --schema prisma/schema.prisma
Set-Location ../payments
npx prisma generate --schema prisma/schema.prisma
Set-Location ../..
```

Client generation does not create database tables or synchronize database schemas.
For a new development database, apply the service's database setup before testing:
run `npx prisma migrate deploy --schema prisma/schema.prisma` from the orders and
payments directories to apply their checked-in migrations, and
`npx prisma db push --schema prisma/schema.prisma` from the users and menu
directories to synchronize their MongoDB schemas/indexes. These commands change
the database selected by that service's `DATABASE_URL`.

### 2. Start RabbitMQ

From the project root:

```powershell
docker compose up -d rabbitmq
docker compose ps
```

The [docker-compose.yml](docker-compose.yml) starts **only RabbitMQ**.

- AMQP connection: `amqp://localhost:5672`
- Management UI: <http://localhost:15672>
- Local development credentials from Compose: username `guest`, password `guest`

### 3. Start the backend services

Open a separate terminal for each required service, with each terminal at the
project root. Keep the processes running. These commands enable watch mode:

| Service | Command |
| --- | --- |
| Users | `npm run start:dev -- users` |
| Orders | `npm run start:dev -- orders` |
| Menu/kitchen | `npm run start:dev -- menu` |
| Payments | `npm run start:dev -- payments` |

Successful users-service startup prints:

```text
users service is running...
Listening on queue: users_queue
```

**`npm start` or `npm run start:dev` without a project name does not start all
services.** It starts the default `cafeteriax-backend` application on port 3000.
Likewise, `startAllMicroservices()` inside the orders application starts its
attached RabbitMQ listener, not the other applications in this repository.

### 4. Start the API gateway

In another terminal at the project root:

```powershell
npm run start:dev -- api-gateway
```

The HTTP listener is configured in [apps/api-gateway/src/main.ts](apps/api-gateway/src/main.ts):

```typescript
await app.listen(process.env.port ?? 3002);
```

The gateway reads lowercase `port` and allows the frontend origin
`http://localhost:5173` through CORS. The frontend's Axios base URL is hardcoded
to `http://localhost:3002` in [frontend/src/utils/api.ts](frontend/src/utils/api.ts).
If either address changes, update the corresponding API URL/CORS configuration.
The Vite configuration has no API proxy; the browser calls the gateway directly.

All these routes use the same gateway:

| HTTP endpoint | Backend service |
| --- | --- |
| `POST /api/register`, `POST /api/login` | Users |
| `GET /api/orders`, `GET /api/orders/:id`, `POST /api/orders/create` | Orders |
| `GET /api/kitchen/menu`, `POST /api/kitchen/menu` | Menu |
| `PUT /api/kitchen/order/:orderId/start`, `PUT /api/kitchen/order/:orderId/ready` | Menu |
| `POST /api/payments`, `GET /api/payments/:orderId`, `POST /api/invoices` | Payments |



### 5. Start the frontend

In another terminal at the project root:
 
run `npm run dev -- --port 5173 --strictPort` inside `frontend`.
Open <http://localhost:5173>. `--strictPort` prevents Vite from silently choosing
another port that the gateway's CORS configuration does not allow.

The minimum signup/login setup is: MongoDB, RabbitMQ, the users service, the API
gateway, and the frontend. Starting the gateway alone does not start the users service.

## Planned Features

The frontend now includes isolated development previews for the customer,
cashier, cook, and administrator workflows. Run the frontend and visit
`http://localhost:5173/preview`. These screens use labelled sample data; business
actions remain disabled and the previews are excluded from production builds.
See [frontend preview documentation](frontend/README.md) and the
[backend handoff](frontend/docs/backend-handoff.md) for current boundaries.

* Place and track orders
* Assign orders to kitchen staff
* Process payments
* Real-time notifications
* JWT-based authentication
* Role-based access (admin, cashier, cook)
* Admin dashboard (sales, orders, etc.)

---

## Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change or improve.

---

## License

MIT License. See `LICENSE` file for details.

---

