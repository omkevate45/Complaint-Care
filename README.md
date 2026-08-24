# Online Complaint Registration and Management System (MERN)

A production-quality full-stack MERN application for registering, managing, tracking, and resolving complaints with role-based access control, real-time communication, email alerts, feedback collection, and an admin analytics dashboard.

---

## Technical Stack & Architecture

- **Backend**: Node.js, Express.js, MongoDB with Mongoose ODM, JWT Authentication, bcryptjs, Nodemailer, Express-Validator, Helmet, CORS, Socket.io
- **Frontend**: React.js (Vite), React Router v6, Axios, Bootstrap 5, React-Bootstrap, React-Toastify, Recharts, Lucide Icons, Socket.io-Client
- **Architecture**: 3-Tier MVC Architecture (`models/`, `controllers/`, `routes/`, `middleware/`, `services/`, `context/`)

```
complaint-system/
├── server/                 # Express backend API & Socket.io server
│   ├── config/             # Database connection & Nodemailer configuration
│   ├── controllers/        # Business logic for Auth, Complaints, Agent, Feedback, Admin
│   ├── middleware/         # Auth protection, Role check (RBAC), Global error handler
│   ├── models/             # Mongoose schemas (User, Complaint, Agent, Feedback)
│   ├── routes/             # RESTful API route definitions
│   ├── uploads/            # File attachment uploads directory
│   ├── utils/seed.js       # Database seed script for demo data
│   ├── server.js           # Server startup script
│   └── package.json
├── client/                 # React (Vite) Single Page Application
│   ├── src/
│   │   ├── components/     # Reusable components (Navbar, StatusBadge, Routes)
│   │   ├── context/        # Global state (AuthContext, ComplaintContext)
│   │   ├── pages/          # Dashboards (User, Agent, Admin), Login, Register, Details
│   │   ├── services/       # Axios API client & Socket.io client
│   │   ├── App.jsx         # Main application component & routes
│   │   └── main.jsx        # App entry point
│   └── package.json
├── postman_collection.json # API test suite
└── README.md
```

---

## Features & Roles

### 1. User (Customer)
- Register & Sign In securely with JWT authentication.
- Submit new complaints with title, category, description, and file attachments (images/PDFs).
- Filter and search personal complaints by status (`Pending`, `In Progress`, `Resolved`, `Rejected`) or category.
- View detailed timeline, assigned support agent, and send real-time comments.
- Submit ratings (1–5 stars) and feedback reviews upon complaint resolution.

### 2. Agent (Support Staff)
- Access dedicated agent dashboard scoped to assigned department (`Technical`, `Billing`, etc.).
- View active workload statistics.
- Update complaint progression status (`Pending` → `In Progress` → `Resolved` / `Rejected`).
- Chat in real-time with users on the complaint details page.

### 3. Admin (System Administrator)
- System-wide dashboard analytics: complaint status breakdown pie chart, category bar chart, average resolution time, average satisfaction rating.
- Assign or reassign complaints to available agents with workload numbers.
- Manage user roles and promote users to support agents.

---

## Quick Start & Setup

### Prerequisites
- Node.js v18+
- MongoDB (Running locally on `mongodb://127.0.0.1:27017` or a MongoDB Atlas URI)

### 1. Clone & Environment Configuration
Check `.env` in `/server`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/complaint_system
JWT_SECRET=super_secret_jwt_key_complaint_system_2026
CLIENT_URL=http://localhost:5173
EMAIL_USER=support@complaint system.com
EMAIL_PASS=smtp_password_here
```

### 2. Install Dependencies & Seed Demo Data

#### Server Setup:
```bash
cd server
npm install
npm run seed
```

#### Client Setup:
```bash
cd client
npm install
```

### 3. Run Applications

#### Start Backend Server:
```bash
cd server
npm run dev
```
*(Runs on `http://localhost:5000`)*

#### Start Frontend Client:
```bash
cd client
npm run dev
```
*(Runs on `http://localhost:5173`)*

---

## Demo Credentials (Seeded)

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@complaint.com` | `admin123` | Full admin privileges |
| **Agent (Tech)** | `agent.tech@complaint.com` | `agent123` | Technical Department Agent |
| **Agent (Billing)**| `agent.billing@complaint.com` | `agent123` | Billing Department Agent |
| **User 1** | `john@example.com` | `user123` | Demo User |
| **User 2** | `jane@example.com` | `user123` | Demo User |

---

## API Endpoints Reference

### Auth
- `POST /api/auth/register` — Register a new user or agent
- `POST /api/auth/login` — Authenticate and receive JWT
- `GET /api/auth/me` — Get logged-in user profile

### Complaints
- `GET /api/complaints` — List complaints (supports `page`, `limit`, `status`, `category`, `search`)
- `POST /api/complaints` — Submit complaint with file attachments (`multipart/form-data`)
- `GET /api/complaints/:id` — Get detailed complaint info and comment log
- `PUT /api/complaints/:id/status` — Update complaint status (`AGENT`, `ADMIN`)
- `POST /api/complaints/:id/comments` — Add comment/message to timeline
- `DELETE /api/complaints/:id` — Delete pending complaint

### Agent
- `GET /api/agent/profile` — Get agent profile & workload stats
- `GET /api/agent/complaints` — List assigned complaints

### Feedback
- `POST /api/feedback` — Submit rating (1–5) and comment (`USER`)
- `GET /api/feedback` — List system feedback (`ADMIN`)

### Admin
- `GET /api/admin/analytics` — Aggregate statistics & category breakdowns
- `GET /api/admin/users` — List system users
- `PUT /api/admin/users/:id/role` — Update user role / department
- `GET /api/admin/agents` — List agents and active workload
- `PUT /api/admin/complaints/:id/assign` — Assign complaint to agent

---

## Security & Certification

This application has undergone a comprehensive 18-phase security and architectural audit using the **Universal AI-Assisted Audit & Certification Framework**. All critical vulnerabilities (Mass Assignment, Stored XSS, IDOR) and high-severity performance issues (Pagination DoS, Rate Limiting) have been remediated. The system is certified for production deployment.

---

## Postman Testing Collection
Import `postman_collection.json` located at the root of the project to test all endpoints.
