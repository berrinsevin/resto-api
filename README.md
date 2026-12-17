# resto-api

Small restaurant order management API — NestJS 10, MongoDB (Mongoose), JWT
role-based auth, Swagger. Local-development use only (`127.0.0.1`).

## Domain

| Resource     | What it represents                                  |
| ------------ | --------------------------------------------------- |
| Users        | admin, manager, waiter, chef, customer              |
| Categories   | menu groupings (Starters, Mains, Desserts, Drinks)  |
| Menu items   | priced dishes, allergens, prep time, soft-delete    |
| Tables       | number, capacity, floor, live status                |
| Reservations | customer × table × time window, with status machine |
| Orders       | table × waiter × lines, discount, tax, tip, total   |
| Bills        | one bill per closed order, payment method & status  |
| Reports      | daily sales, top items, revenue by waiter           |

## Setup

```bash
# 1. install
npm install

# 2. configure
cp .env.example .env            # edit MONGO_URI / JWT_SECRET if needed

# 3. start a local MongoDB (default: mongodb://127.0.0.1:27017)

# 4. seed fixtures (idempotent, uses deterministic ObjectIds)
npm run seed

# 5. run the API in watch mode
npm run start:dev
```

Then open:

- Swagger docs: <http://127.0.0.1:3002/docs>
- Postman collection: `postman/resto-api.postman_collection.json`

## Seeded accounts

Login with `POST /auth/login`:

| Email                  | Password      | Role     |
| ---------------------- | ------------- | -------- |
| admin@resto.local      | admin-pass    | admin    |
| manager@resto.local    | manager-pass  | manager  |
| alice@resto.local      | waiter-pass   | waiter   |
| bob@resto.local        | waiter-pass   | waiter   |
| chef@resto.local       | chef-pass     | chef     |
| customer@resto.local   | customer-pass | customer |

## Pagination

List endpoints follow the DataTables convention used across the codebase:

```http
GET /menu-items?start=0&length=25&draw=1
```

```json
{
  "draw": 1,
  "recordsTotal": 10,
  "recordsFiltered": 10,
  "data": [ ... ]
}
```

- `recordsTotal` — total documents in the collection
- `recordsFiltered` — documents matching the current filter (page-independent)
- `data` — the current page

## Role-based access

`JwtAuthGuard` + `RolesGuard` on every write and most reads. Scope rules:

- **Admin, Manager** — unrestricted.
- **Chef** — can read orders and change order status (`preparing` → `served`).
- **Waiter** — can read **their own** orders and change status on them.
- **Customer** — can create a reservation; cannot see other customers' data.

## Local-only

The service binds to `127.0.0.1` on purpose. Do not expose this port — the
seed users have weak default passwords and the JWT secret in `.env.example` is
a placeholder.

## License

UNLICENSED, internal use only.
