# VitalBytes - Digital Personal Health Assistant

A full-stack web platform acting as a digital personal health assistant with three distinct portals sharing one backend.

## Features

- **Customer Portal**: Symptom checker, AI assessments, doctor search/booking, health records, advisor chat
- **Hospital Portal**: Doctor roster management, appointment scheduling, patient records
- **Staff Console**: Hospital approvals, platform analytics, audit logs
- **AI-Powered**: OpenAI GPT-4 for structured symptom analysis with diet plans
- **Real-time**: Socket.io for advisor chat
- **3D/Motion**: React Three Fiber + Framer Motion for immersive transitions
- **Custom Design System**: Unique "calm clinical trust" visual identity

## Tech Stack

- **Frontend**: React 18 + Vite + TypeScript + Tailwind CSS + Framer Motion + React Three Fiber
- **Backend**: Node.js + Express + TypeScript + Prisma ORM
- **Database**: PostgreSQL (Docker for local dev)
- **Auth**: JWT + Refresh Tokens + RBAC
- **AI**: OpenAI GPT-4
- **Real-time**: Socket.io
- **File Storage**: S3-compatible (AWS S3 / Cloudflare R2)

## Project Structure

```
vitalbytes/
├── frontend/          # React + Vite + TypeScript
├── backend/           # Express + TypeScript + Prisma
├── shared/            # Shared TypeScript types
├── docker-compose.yml # PostgreSQL + Redis
└── package.json       # Root workspace config
```

## Getting Started

### Prerequisites

- Node.js 20+
- Docker & Docker Compose
- OpenAI API key

### Installation

1. **Clone and install dependencies**
   ```bash
   cd vitalbytes
   npm install
   ```

2. **Start database**
   ```bash
   docker-compose up -d
   ```

3. **Configure environment**
   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   # Edit .env files with your API keys
   ```

4. **Setup database**
   ```bash
   npm run db:generate
   npm run db:push
   npm run db:seed
   ```

5. **Start development servers**
   ```bash
   npm run dev
   ```

   - Frontend: http://localhost:5173
   - Backend: http://localhost:4000
   - Prisma Studio: `npm run db:studio`

## Environment Variables

### Backend (.env)
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/vitalbytes"
JWT_SECRET="your-secret-key"
JWT_REFRESH_SECRET="your-refresh-secret"
OPENAI_API_KEY="your-openai-key"
CORS_ORIGIN="http://localhost:5173"
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:4000
VITE_SOCKET_URL=http://localhost:4000
```

## API Endpoints

### Auth
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Assessments
- `POST /api/assessments` - Create AI assessment
- `GET /api/assessments/my` - Get user's assessments
- `GET /api/assessments/:userId` - Get user assessments (staff)

### Doctors
- `GET /api/doctors` - Search doctors
- `GET /api/doctors/:id` - Get doctor details
- `GET /api/doctors/specialties/list` - List specialties

### Appointments
- `POST /api/appointments` - Book appointment
- `GET /api/appointments/my` - Get user appointments
- `GET /api/appointments/:id` - Get appointment details
- `PATCH /api/appointments/:id` - Update appointment

### Hospital
- `GET /api/hospital/my-hospital` - Get hospital info
- `GET /api/hospital/appointments` - Get hospital appointments
- `POST /api/hospital/doctors` - Add doctor
- `PATCH /api/hospital/doctors/:id` - Update doctor

### Staff
- `GET /api/staff/hospitals/pending` - Pending hospital approvals
- `PATCH /api/staff/hospitals/:id/approve` - Approve/reject hospital
- `GET /api/staff/analytics` - Platform analytics
- `GET /api/staff/audit-logs` - Audit logs

### Chat
- `POST /api/chat` - Create chat
- `GET /api/chat/my` - Get user chats
- `GET /api/chat/:id` - Get chat with messages
- `POST /api/chat/:id/messages` - Send message

## Test Accounts (after seeding)

- **Admin**: admin@vitalbytes.com / password123
- **Patient**: patient@example.com / password123
- **Hospital Staff**: staff@citygeneral.com / password123
- **Advisor**: advisor@vitalbytes.com / password123

## Deployment

### Frontend (Vercel/Netlify)
```bash
cd frontend
npm run build
# Deploy dist/ folder
```

### Backend (Render/Railway/AWS)
```bash
cd backend
npm run build
# Start with: node dist/index.js
```

### Database (Supabase/Neon/RDS)
Use managed PostgreSQL and update DATABASE_URL.

## Design System

The platform uses a custom "calm clinical trust" design system:

- **Colors**: Muted teal (#3a9d85), deep navy (#435366), warm off-white
- **Fonts**: Space Grotesk (display) + DM Sans (body)
- **Components**: Radix UI primitives with custom styling
- **3D Elements**: Abstract molecular/anatomical motifs via R3F
- **Transitions**: Framer Motion page transitions with 3D depth

## Security

- JWT with short-lived access tokens + refresh tokens
- Role-based access control (customer/hospital_staff/vitalbytes_staff)
- Rate limiting on AI endpoints
- Helmet.js for security headers
- CORS configured for frontend origin
- Passwords hashed with bcrypt (12 rounds)

## Medical Disclaimer

**This platform provides preliminary health assessments only. It is not a medical diagnosis. Always consult a licensed healthcare professional for medical advice, diagnosis, or treatment. In case of emergency, contact emergency services immediately.**

## License

MIT License - see LICENSE file for details.