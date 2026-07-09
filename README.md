# AI Developer Assistant

![CI](https://github.com/<OWNER>/<REPO>/actions/workflows/ci.yml/badge.svg)
![Deploy Frontend](https://github.com/<OWNER>/<REPO>/actions/workflows/deploy-pages.yml/badge.svg)

Replace `<OWNER>/<REPO>` with your GitHub repository path after first push.

A full-stack developer productivity platform that combines GitHub integration with Gemini AI capabilities. Track repositories, generate AI-powered code reviews, manage tasks, collaborate with your team in real-time, and boost delivery velocity.

## Features

- **Dashboard** — Repository health, AI insights, productivity metrics, and activity feed
- **GitHub Integration** — Repositories, branches, commits, pull requests, issues, and stats (with mock fallback)
- **AI Tools** — Code analysis, code review, documentation generation, and PR summaries powered by Gemini
- **Team Workspace** — Real-time presence, team chat via Socket.io, and collaboration tools
- **Productivity** — Task dashboard, Markdown notes, saved AI reports, and notification center
- **Authentication** — GitHub OAuth with JWT sessions and demo mode

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React 19, Vite, Tailwind CSS 4, React Router, Socket.io Client |
| Backend | Express, MongoDB (Mongoose), Socket.io, JWT |
| AI | Google Gemini API |
| DevOps | Docker, Docker Compose, GitHub Actions, Nginx |

## Project Structure

```
├── src/                  # React frontend
│   ├── components/       # Shared UI components
│   ├── context/          # Auth & toast providers
│   ├── hooks/            # Custom hooks (fetch, socket)
│   ├── layouts/          # App shell layout
│   ├── lib/              # API client
│   └── pages/            # Route pages
├── backend/              # Express API
│   └── src/
│       ├── config/       # DB & app config
│       ├── data/         # Mock fallback data
│       ├── middleware/    # Auth & error handling
│       ├── models/       # Mongoose schemas
│       ├── routes/       # API routes
│       ├── services/     # GitHub & Gemini services
│       ├── socket/       # Socket.io setup
│       └── utils/        # Helpers
├── docker-compose.yml    # Full stack orchestration
└── .github/workflows/    # CI/CD pipeline
```

## Quick Start

### Prerequisites

- Node.js 22+
- MongoDB (local or Docker)
- GitHub OAuth App (optional — demo mode works without it)
- Gemini API key (optional — mock AI responses available)

### 1. Clone and install

```bash
git clone <repo-url>
cd ai-developer-assistant
npm install
cd backend && npm install && cd ..
```

### 2. Configure environment

```bash
cp .env.example .env
cp backend/.env.example backend/.env
```

Edit `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ai-developer-assistant
JWT_SECRET=your-secret-key
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GEMINI_API_KEY=your_gemini_api_key
```

Optional frontend env (`.env`):

```env
VITE_API_URL=http://localhost:5000
VITE_BASE_PATH=/
VITE_USE_HASH_ROUTER=false
```

### 3. Start development

```bash
# Start MongoDB (if using Docker)
docker run -d -p 27017:27017 --name ada-mongo mongo:7

# Run both frontend and backend
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- Health check: http://localhost:5000/api/health

### 4. Sign in

Click **Try Demo Mode** on the login page, or configure GitHub OAuth for live authentication.

## Production Release Checklist

Before pushing public release changes:

```bash
npm run check
```

And verify:

- `backend/.env` is not committed
- GitHub OAuth credentials are valid
- `CLIENT_URL` points to your public frontend URL
- `CLIENT_LOGIN_PATH` and `CLIENT_AUTH_SUCCESS_PATH` match your router mode

## Public Deployment

This project deploys best as:

- Frontend: GitHub Pages
- Backend API: Render/Railway/Fly.io (or any Node host)

### 1) Deploy Backend API

Deploy `backend/` and set these environment variables:

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=<your production mongo uri>
JWT_SECRET=<strong random secret>
CLIENT_URL=<your public frontend url>
CLIENT_LOGIN_PATH=/#/login
CLIENT_AUTH_SUCCESS_PATH=/#/app
GITHUB_CLIENT_ID=<oauth client id>
GITHUB_CLIENT_SECRET=<oauth client secret>
GITHUB_CALLBACK_URL=<your backend url>/api/auth/github/callback
GEMINI_API_KEY=<optional>
```

Notes:

- For GitHub Pages (hash routing), keep `CLIENT_LOGIN_PATH=/#/login` and `CLIENT_AUTH_SUCCESS_PATH=/#/app`.
- If you use a normal domain with browser routing, use `/login` and `/app` instead.

### 2) Deploy Frontend to GitHub Pages

This repo includes [deploy-pages.yml](.github/workflows/deploy-pages.yml).

Set repository variable in GitHub:

- `VITE_API_URL=https://<your-backend-domain>`

Then:

1. Push to `main` or `master` (or run workflow manually)
2. In GitHub: Settings -> Pages -> Source: GitHub Actions
3. Wait for workflow `Deploy Frontend (GitHub Pages)` to finish

The workflow automatically sets:

- `VITE_USE_HASH_ROUTER=true`
- `VITE_BASE_PATH=/<repo-name>/`

### 3) Configure GitHub OAuth App (Production)

GitHub OAuth App settings must match deployed URLs:

- Homepage URL: your public frontend URL (GitHub Pages URL)
- Authorization callback URL: `<your backend url>/api/auth/github/callback`

## Docker Deployment

```bash
# Build and start all services
docker compose up -d

# View logs
docker compose logs -f

# Stop
docker compose down
```

Services:
- Frontend (Nginx): http://localhost:5173
- Backend API: http://localhost:5000
- MongoDB: localhost:27017

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/auth/github` | GitHub OAuth redirect |
| POST | `/api/auth/demo` | Demo login |
| GET | `/api/auth/me` | Current user |
| GET | `/api/github/repos` | List repositories |
| POST | `/api/ai/analyze` | AI code analysis |
| POST | `/api/ai/review` | AI code review |
| POST | `/api/ai/docs` | Generate documentation |
| POST | `/api/ai/pr-summary` | PR summary |
| GET | `/api/stats` | Dashboard stats |
| GET | `/api/reports` | Saved reports |
| GET/POST | `/api/tasks` | Task management |
| GET/POST | `/api/notes` | Markdown notes |
| GET | `/api/notifications` | Notifications |

## GitHub OAuth Setup

1. Go to GitHub → Settings → Developer settings → OAuth Apps
2. Create a new OAuth App:
   - Homepage URL: `http://localhost:5173`
   - Callback URL: `http://localhost:5000/api/auth/github/callback`
3. Copy Client ID and Client Secret to `backend/.env`

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start frontend + backend concurrently |
| `npm run dev:frontend` | Start Vite dev server only |
| `npm run dev:backend` | Start Express API only |
| `npm run check` | Lint + build (release gate) |
| `npm run build` | Build frontend and backend |
| `npm run lint` | Run ESLint |
| `npm start` | Start production backend |

## License

MIT
