# Deployer

Multi-user CI/CD service by **Localzet Group**

## 🚀 Features

- Multi-user authentication with JWT
- Team-based project management
- Automated deployments via GitHub webhooks
- Docker image building and Portainer integration
- Pipeline execution with BullMQ
- Telegram notifications
- Modern UI with Mantine
- Single Docker image for production

## 🛠 Tech Stack

- **Backend:** NestJS, Prisma, PostgreSQL, BullMQ, Redis, JWT
- **Frontend:** React, Vite, Mantine UI, React Query
- **Integrations:** GitHub Webhooks, Portainer API, Telegram Bot

## 📦 Development Setup

1. Clone the repository
2. Copy `.env.example` to `.env` and configure
3. Start services: `docker-compose up -d`
4. Install dependencies: `npm install`
5. Generate Prisma client: `cd backend && npx prisma generate`
6. Run migrations: `cd backend && npx prisma migrate dev`
7. **Create first admin user** (choose one method):
   - **Option A (Recommended):** Visit `http://localhost:3000/setup` after starting the app
   - **Option B:** Run seed script: `cd backend && npm run prisma:seed`
   - **Option C:** Use API: `POST /api/setup/first-admin` with email and password
8. Start development:
   - Backend: `cd backend && npm run start:dev`
   - Frontend: `cd frontend && npm run dev`

## 🐳 Production Docker Build

Build production image (single image with frontend and backend):
```bash
docker build -t localzet/deployer .
```

Run container:
```bash
docker run -p 3000:3000 \
  -e DATABASE_URL="postgresql://user:pass@host:5432/db" \
  -e REDIS_HOST=redis \
  -e REDIS_PORT=6379 \
  -e JWT_SECRET=your-secret \
  -v /var/run/docker.sock:/var/run/docker.sock \
  localzet/deployer
```

## 📋 Prisma Commands

```bash
# Generate Prisma Client
cd backend && npx prisma generate

# Run migrations
cd backend && npx prisma migrate dev

# Seed database (creates default admin if no users exist)
cd backend && npm run prisma:seed

# Open Prisma Studio
cd backend && npx prisma studio
```

## 👤 First Admin Setup

After running migrations, you need to create the first admin user. Three options:

1. **Web UI (Recommended):** Visit `http://localhost:3000/setup` in your browser
2. **Seed Script:** Run `cd backend && npm run prisma:seed` (creates admin@localzet.com / admin123)
3. **API:** `POST /api/setup/first-admin` with `{ "email": "...", "password": "..." }`

**Default credentials (if using seed):**
- Email: `admin@localzet.com`
- Password: `admin123`
- ⚠️ **Change password immediately after first login!**

## 🔧 Configuration

### Environment Variables

- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_HOST` - Redis host
- `REDIS_PORT` - Redis port
- `JWT_SECRET` - Secret for JWT tokens
- `JWT_EXPIRES_IN` - JWT expiration (default: 7d)
- `PORT` - Server port (default: 3000)
- `FRONTEND_URL` - Frontend URL for CORS
- `TELEGRAM_BOT_TOKEN` - Telegram bot token
- `TELEGRAM_CHAT_ID` - Telegram chat ID

## 📚 API Documentation

Swagger documentation available at: `http://localhost:3000/api/docs`

## 🔐 Authentication

- Register: `POST /api/auth/register`
- Login: `POST /api/auth/login`
- Get current user: `GET /api/auth/me`

## 📝 License

Copyright © Localzet Group

