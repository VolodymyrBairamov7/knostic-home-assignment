# Tiny Inventory — Full-Stack Inventory Management System

A modern, production-ready inventory management system for tracking stores and products. Built with TypeScript, React, Express, and Prisma.

## Quick Start

### Prerequisites
- Docker & Docker Compose (recommended)
- Node.js 18+ (for local development without Docker)

### Run with Docker (Recommended)
```bash
docker compose up --build
```

Access the application:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:4000

The database is automatically migrated and seeded with sample data on first run.

**Troubleshooting Docker:**
- If you see connection errors, wait 20-30s for the server to fully start
- Check server logs: `docker compose logs server`
- Reset data: `docker compose down` then `docker compose up --build`

### Run with Docker (Production)
```bash
docker compose -f docker-compose.yml up --build
```

### Local Development
```bash
# Install dependencies
cd server && npm install
cd ../web && npm install

# Setup database & seed data
cd ../server
npm run prisma:generate
npm run prisma:migrate
npm run seed

# Start servers (in separate terminals)
npm run dev          # Backend at :4000
cd ../web && npm run dev  # Frontend at :5173
```

## API Documentation

### Products Resource
- `GET /products?page=1&limit=10&category=...&minPrice=...&maxPrice=...&search=...` — List products with filtering & pagination
- `GET /products/:id` — Get product details
- `PUT /products/:id` — Update product

### Statistics (Aggregation)
- `GET /stats` — Get inventory statistics: total products, inventory value, averages, counts by category & store

### Response Format
```json
{
  "data": [...],
  "meta": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "pages": 10
  }
}
```

## Decisions & Trade-offs

### Technology Choices

**Backend: Express + TypeScript**
- Lightweight and familiar for REST APIs
- Excellent TypeScript support
- Trade-off: Not a full framework like NestJS, but simpler & sufficient for this scope

**Database: SQLite + Prisma**
- Prisma ORM provides type-safe queries and auto-migrations
- SQLite requires no external dependencies
- Trade-off: SQLite not suitable for high-concurrency production; would use PostgreSQL at scale

**Frontend: React + Vite**
- Fast development experience with HMR
- Modern tooling; much faster than webpack
- Trade-off: Added build step vs. vanilla JS, but worth it for component reusability

### API Design

**Pagination over infinite scroll**: Cleaner UX and predictable performance
- Implemented with `skip/take` pattern in Prisma
- Defaults: page 1, limit 10

**Stats as separate endpoint**: Prevents expensive aggregations on main list
- Non-trivial operation isolates performance impact
- Client can fetch independently when needed

### Input Validation

Used **Zod** for schema validation
- Type-safe runtime validation
- Clear error messages
- Automatic TypeScript type inference

### Error Handling

Consistent error response structure:
```json
{ "error": "descriptive message", "details": {...} }
```
- 400 for bad requests (validation failures)
- 404 for not found
- 500 for server errors with logging

## Testing Approach

### Test Strategy
- **Unit tests**: Validation schemas with Zod
- **Integration tests**: API endpoints with mocked Prisma

### Running Tests
```bash
cd server
npm test                 # Run all tests
npm run test:coverage    # With coverage
```

### Test Coverage
- ✅ Endpoint happy paths (GET, PUT, filtering)
- ✅ Input validation (invalid IDs, missing fields)
- ✅ Error cases (404, 500, constraint violations)
- ✅ Pagination edge cases (invalid page, zero results)
- ✅ Filter combinations (category + price range)

### Why Vitest?
- Native ESM support, faster than Jest
- Works great with TypeScript
- Excellent Vue/React ecosystem support

## Known Limitations & Next Steps

### Current Limitations
1. **No user authentication** — Anyone can modify any product. Need JWT-based access control.
2. **Single-file routes** — `index.ts` is getting large. Should split into route modules (`routes/products.ts`, `routes/stats.ts`).
3. **SQLite in production** — Works fine for demos/staging. Need PostgreSQL migration strategy for scalability.
4. **Basic error messages** — Missing details on constraint violations (e.g., duplicate store names).
5. **No Store management UI** — Can't create/edit/delete stores from the frontend, only via seed data.
6. **Stats endpoint inefficiency** — Loads all products into memory. Should use DB aggregations.

### Realistic Priority Fixes (by impact)
1. **Add Store CRUD endpoints** (backend) — Essential to make stores actually manageable
2. **Extract route handlers** — Keep `index.ts` under 300 lines for maintainability
3. **Better Prisma error handling** — Catch and map database constraint errors to user-friendly messages
4. **Product creation UI** — Without this, system is read-only for end users
5. **Environment configuration** — Use `.env` files properly instead of hardcoded values
6. **Database aggregation optimization** — Replace `findMany()` + filtering with `_sum`, `_avg` in stats

### Tech Debt to Address
- Tests are schema validation only; need actual integration tests with test database
- No request logging or structured error tracking
- Docker startup sequence is fragile (shell scripts are difficult to maintain)
- No validation on Store creation (name length, location requirements)

## Project Structure

```
.
├── server/               # Backend API
│   ├── src/
│   │   ├── index.ts     # Express app & routes
│   │   ├── validation   # Zod schemas
│   │   └── __tests__/   # Test files
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts      # 10 stores × 6 products
│   └── Dockerfile
├── web/                  # React frontend
│   ├── src/
│   │   ├── pages/       # ProductsList, ProductDetails, Dashboard
│   │   ├── components/
│   │   ├── api.ts       # API client
│   │   └── types.ts
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## Seed Data

The database is automatically seeded with:
- **10 stores** across major Ukrainian cities
- **60 products** (6 per store, random categories/prices)
- **7 product categories**: Electronics, Furniture, Clothing, Sports, Books, Toys, Groceries

Run `npm run seed` to reset data.

## License

MIT
