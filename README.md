# PulseHR — Enterprise Human Resource Management System

A full-stack, production-structured HRM web application built with **React, TypeScript, Tailwind CSS, Recharts, Node.js, Express, PostgreSQL, and Prisma ORM**.

## Architecture

- `backend/`: Express + TypeScript REST API (`/api/v1/*`), JWT access/refresh auth, bcrypt, Zod validation, RBAC permission middleware, Multer private file storage, PDFKit payslips, Swagger/OpenAPI at `/api-docs`, and Prisma ORM.
- `frontend/`: Vite + React 19 + TypeScript + Tailwind CSS corporate blue enterprise SaaS UI.
- `docs/`: Development demo credentials and API notes.

## Quick Start

1. **Configure Environment Variables**:
   - Copy `backend/.env.example` to `backend/.env` and set your PostgreSQL `DATABASE_URL` and JWT secrets.
   - Copy `frontend/.env.example` to `frontend/.env` (optional when using Vite proxy).

2. **Initialize Database & Seed Demo Data**:
   ```bash
   npm --prefix backend run prisma:generate
   npm --prefix backend run prisma:push
   npm --prefix backend run prisma:seed
   ```

3. **Run Development Servers**:
   ```bash
   npm run dev:backend
   npm run dev:frontend
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000/api/v1`
   - Swagger API Docs: `http://localhost:5000/api-docs`

4. **Run Tests & Production Builds**:
   ```bash
   npm run test:backend
   npm run build
   ```
