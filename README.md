# Stockify Server

Hacktiv8 Phase 3 Final Project - Server

## Docker Compose (recommended)

Runs MongoDB and the server together. MongoDB is not exposed publicly
(it is bound to `127.0.0.1:27017` on the host for debugging only).

1. Copy the example environment file and fill in strong generated values.
   Never commit `.env`.

   ```bash
   cp .env.example .env
   # edit .env: MONGO_ROOT_PASSWORD, ACCESS_TOKEN_SECRET,
   # REFRESH_TOKEN_SECRET, WAREHOUSE_PASSWORD, CLIENT
   ```

2. Build and start:

   ```bash
   docker compose up -d --build
   docker compose ps
   curl http://127.0.0.1:3000/api/
   ```

3. Seed the database (only on a fresh/empty database — seeders delete
   existing documents in their collections):

   ```bash
   docker compose exec server node src/seeders/seedUsers.js
   docker compose exec server node src/seeders/seedWarehouse.js
   docker compose exec server node src/seeders/seedProduct.js
   docker compose exec server node src/seeders/seedDummyOrder.js
   ```

4. Stop (data stays in the `mongo-data` volume):

   ```bash
   docker compose down
   ```

   To also delete the database volume: `docker compose down -v`
   (destructive — only when you mean to reset the database).

## Local Node setup (external MongoDB)

1. `npm install`
2. Create `.env` with `PORT`, `MONGODB_URI`, `ACCESS_TOKEN_SECRET`,
   `REFRESH_TOKEN_SECRET`, `WAREHOUSE_PASSWORD`, and `CLIENT`.
3. Run the four seeders above with `node` instead of `docker compose exec`.
4. `npm run start`

## Tests

```bash
npm test
```

Tests use `mongodb-memory-server`, so they do not need Docker or a
running MongoDB.

## CI/CD

GitHub Actions (`.github/workflows/ci-cd.yml`):

- Pull requests and pushes to `main`: test job (`npm ci`, Jest serially,
  dummy test-only env values; tests use `mongodb-memory-server`).
- Pushes to `main` only, after tests pass: build the server image and
  push it to GHCR as `ghcr.io/hafidzahm/stockify-server:<commit-sha>`
  and `:main`, then deploy to the EC2 over SSH — pull the image with
  Docker Compose (`SERVER_IMAGE` in the EC2 `.env`), start it, prune
  old images, and health-check `GET /api/`. The deploy job fails if
  the health check fails.

Required GitHub Actions secrets (names only): `EC2_HOST`, `EC2_USER`,
`EC2_SSH_KEY` (a dedicated deploy key, not a personal key). Real app
and MongoDB secrets stay only in the EC2 `.env`; CI does not need them.
