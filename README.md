# K12 Education Platform

A unified school management, LMS, communication, and analytics platform built from the best architectural ideas in:

- `TEAMSchools/teamster`: education data pipeline and SIS analytics patterns.
- `OpenEducationAnalytics/OpenEducationAnalytics`: KPI-driven education analytics and at-risk modeling.
- `thomasmendez/open-lms-blended`: MERN-based LMS foundations.

## Stack

- React 18, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, Recharts.
- Node.js, Express, TypeScript, MongoDB, Mongoose, Passport JWT, Nodemailer.
- Docker Compose for local MongoDB/API/web orchestration.
- PM2-ready production process file.

## Local Setup

```bash
cp .env.example .env
npm install
npm run dev
```

The API runs on `http://localhost:4000/api/v1` and the web app runs on `http://localhost:5173`.

## Run Without Docker or MongoDB

This machine-friendly mode starts an embedded in-memory MongoDB and seeds demo records automatically:

```bash
npm run dev:memory
```

Demo users:

- `admin@school.example` / `password123`
- `teacher@school.example` / `password123`
- `student@school.example` / `password123`
- `parent@school.example` / `password123`

Data in memory mode resets when the API process stops. For persistent data, install MongoDB locally and use `MONGODB_URI` from `.env`.

## Modules

Authentication, SIS, attendance, LMS courses/lessons, assignments/submissions with quiz auto-grading, gradebook report-card output, analytics, messaging, announcements, schedule conflict detection, notifications, and IT/maintenance requests.
