# 🗳️ Secure E-Voting

A full-stack web application for running secure online elections, with email OTP verification, JWT authentication, one-vote-per-user enforcement, an admin dashboard, audit logs and live results.

## Features

- Voter registration and login with **email OTP verification**
- **One vote per user**, enforced on the server
- Multi-role system: voter, admin and super admin
- Election and candidate management (with candidate photo uploads)
- Live results page and scheduled result publishing
- Comments / discussion on elections and candidates
- Audit logs and a security dashboard
- Security middleware: Helmet, rate limiting, request slow-down, input validation, bcrypt password hashing

## Tech Stack

| Layer    | Technology |
|----------|------------|
| Frontend | React 19, Vite, Tailwind CSS 4, React Router, Axios |
| Backend  | Node.js, Express, JWT, Multer, Nodemailer |
| Database | MongoDB (Mongoose) |

## Project Structure

```
secure-e-voting/
├── backend/     # Express REST API
├── frontend/    # React + Vite app
└── docs/        # Detailed guide and design notes
```

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)

### 1. Clone
```bash
git clone https://github.com/<your-username>/secure-e-voting.git
cd secure-e-voting
```

### 2. Backend
```bash
cd backend
cp .env.example .env     # then fill in the values
npm install
npm run dev
```
The API runs at `http://localhost:5000` (health check: `/api/health`).

### 3. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
The app runs at `http://localhost:5173`.

## Environment Variables

**backend/.env**

| Variable | Description |
|----------|-------------|
| `PORT` | API port (default `5000`) |
| `NODE_ENV` | `development` or `production` (rate limiting is enabled in production) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random string used to sign tokens (**required**) |
| `EMAIL_USER`, `EMAIL_PASS` | Gmail address and App Password for sending OTPs. If empty in development, an Ethereal test inbox is used |
| `ADMIN_CREATION_SECRET` | Secret required to create admin accounts |
| `SUPER_ADMIN_SECRET` | Secret required for super admin setup |
| `CLIENT_URL` | Deployed frontend URL(s), comma-separated, allowed by CORS |

**frontend/.env**

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend API base URL, e.g. `https://your-api.onrender.com/api` |

## Deployment

**Database:** create a MongoDB Atlas cluster and copy its connection string into `MONGODB_URI`.

**Backend (Render / Railway):**
- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Set all backend environment variables, with `NODE_ENV=production` and `CLIENT_URL` set to your frontend URL.

**Frontend (Vercel / Netlify):**
- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`
- Set `VITE_API_URL` to `https://<your-backend-url>/api`

> Note: uploaded candidate photos are stored on the server disk, which is wiped on redeploy on most free hosts. For production, use persistent storage or a service like Cloudinary, or paste image URLs instead.

## Live Demo
- Frontend: https://secure-e-voting-zeta.vercel.app
- API health check: https://secure-e-voting-we3i.onrender.com/api/health

> The backend runs on a free tier and sleeps when idle, so the first request can take up to ~50 seconds.

## Documentation

- [Detailed guide](docs/DETAILED_GUIDE.md): architecture, user flows, API reference
- [Design notes](docs/DESIGN_UPDATES.md)

## Author

**Krithi G Rao**
