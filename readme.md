# Suraj.dev — Personal Engineering Portfolio

<p align="center">
  <strong>Building Systems. Exploring Technology. Solving Problems.</strong>
</p>

<p align="center">
  A personal engineering portfolio showcasing software development, robotics interests, Linux experimentation, and technical projects.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?logo=node.js&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/Status-Development-orange" />
</p>

---

## About

**Suraj.dev** is a personal portfolio project designed to present my engineering interests, technical development, projects, and learning journey through a modern web experience.

The portfolio brings together software development, robotics, Linux, and intelligent systems in one place.

It is designed to serve different visitors, including recruiters, developers, students, and general visitors, through an optional visitor-perspective experience.

## Design Philosophy

The visual direction combines:

- **Editorial Modern:** Clean typography, structured layouts, and strong visual hierarchy.
- **Glassmorphism:** Frosted-glass surfaces, translucent cards, and layered navigation.
- **Dark Cinematic:** Atmospheric visuals and immersive introductory experience.
- **Retro Digital:** Subtle terminal-inspired details reflecting Linux and engineering interests.

### Design System

| Element | Direction |
|---|---|
| Primary background | `#F7F7F5` |
| Graphite | `#171717` |
| Accent orange | `#E86B35` |
| Muted grey | `#A5A5A0` |
| Display typography | Space Grotesk |
| Body typography | Inter |
| Technical typography | JetBrains Mono |

## Core Features

### 1. Interactive Portfolio Experience

- Cinematic introductory animation.
- Visitor perspective selection.
- Responsive navigation.
- Smooth transitions and interactive elements.
- Reduced-motion accessibility support.

### 2. Visitor Perspectives

Visitors can explore the same portfolio through different content priorities.

| Perspective | Focus |
|---|---|
| Recruiter | Projects, skills, education, and professional direction |
| Developer | Code, architecture, repositories, and technical work |
| Student | Learning journey, education, and resources |
| Explorer | Background, interests, and selected work |

### 3. Project Showcase

- Dynamic project listings.
- Individual project detail pages.
- Technology stack information.
- Project descriptions and implementation details.
- GitHub and live demonstration links.
- Search, filtering, and pagination.

### 4. Technical Blog

- Blog listing and individual article pages.
- Categories and tags.
- Search and pagination.
- Draft and published content management.

### 5. About and Journey

- Personal introduction.
- Technical interests.
- Education and learning journey.
- Skills and areas of exploration.

### 6. Contact System

- Contact form.
- Server-side validation.
- Input sanitization and spam protection.
- Admin-managed message inbox.

### 7. Admin Dashboard

A private dashboard for managing portfolio content.

- Admin authentication.
- Project creation, editing, and deletion.
- Blog creation and publishing.
- Contact message management.
- Dashboard statistics.
- Session-based authentication using HTTP-only cookies.

---

## Technology Stack

### Frontend

- React
- Vite
- React Router
- Tailwind CSS / custom CSS
- Lucide React

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens
- bcryptjs
- Helmet
- express-rate-limit

### Development and Testing

- Git and GitHub
- ESLint
- Vite production build
- Node.js backend test suites
- Chrome DevTools Protocol browser testing

---

## Project Architecture

```text
suraj-dev/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── data/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   └── App.jsx
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── server.js
│   ├── .env.example
│   └── package.json
│
├── DEPLOYMENT.md
├── package.json
└── README.md
```

*The directory structure may evolve as development continues.*

## Getting Started

### Prerequisites

Install the following:

- Node.js (compatible with the project dependencies)
- npm
- MongoDB Atlas account or local MongoDB instance
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git

cd YOUR_REPOSITORY
```

Replace the repository URL with your actual GitHub repository.

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create the backend environment file:

```bash
cp backend/.env.example backend/.env
```

Configure the required values:

```env
PORT=5000
NODE_ENV=development

CLIENT_URL=http://localhost:5173

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_secure_secret
JWT_EXPIRES_IN=1d

COOKIE_NAME=suraj_admin_token
COOKIE_SECURE=false
TRUST_PROXY=0
```

Never commit your `.env` file or publish authentication credentials.

### 4. Start the Application

From the repository root:

```bash
npm run dev
```

The development application should be available at:

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`
- Health check: `http://localhost:5000/api/health`

### 5. Create an Admin Account

After configuring the database and JWT secret:

```bash
npm run create-admin --prefix backend
```

Use the interactive prompts to create your administrator account.

---

## Available Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start frontend and backend |
| `npm run build` | Build frontend for production |
| `npm run lint --prefix frontend` | Run frontend linting |
| `npm test` | Run backend test suites |

Additional backend test commands are available through the backend package scripts.

## API Overview

### Public APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | API health |
| GET | `/api/projects` | Published projects |
| GET | `/api/projects/featured` | Featured projects |
| GET | `/api/projects/:slug` | Project details |
| GET | `/api/blogs` | Published articles |
| GET | `/api/blogs/categories` | Blog categories |
| GET | `/api/blogs/:slug` | Article details |
| POST | `/api/messages` | Submit contact message |

### Authentication APIs

| Method | Endpoint |
|---|---|
| POST | `/api/auth/login` |
| POST | `/api/auth/logout` |
| GET | `/api/auth/me` |

Administrative project, blog, and message endpoints require authentication and appropriate request protection.

## Security

Security measures implemented in the backend include:

- HTTP-only authentication cookies.
- Password hashing with bcryptjs.
- JWT-based authentication.
- Authentication middleware.
- CSRF Origin/Referer validation.
- Login and contact form rate limiting.
- Request validation and input whitelisting.
- Helmet security headers.
- Published-content restrictions.
- Protected administrative endpoints.

## Testing and Quality Assurance

The application has undergone local integration and browser testing.

Reported verification includes:

- Frontend linting.
- Production build.
- Five backend test suites.
- Public page navigation.
- Admin authentication and session restoration.
- Project, blog, and contact workflows.
- Desktop, tablet, and mobile viewport checks.
- Browser console and horizontal-overflow checks.

These results describe local testing, not a guarantee of production deployment readiness.

## Development Roadmap

- [x] Project initialization and architecture.
- [x] Express and MongoDB foundation.
- [x] Database models.
- [x] Admin authentication.
- [x] Project management APIs.
- [x] Blog management APIs.
- [x] Contact message APIs.
- [x] Backend integration and security audit.
- [x] React frontend foundation.
- [x] Public portfolio pages.
- [x] Admin dashboard.
- [x] Local integration and responsive QA.
- [ ] Final visitor-perspective experience.
- [ ] Final homepage visual refinement.
- [ ] Add verified personal content and project data.
- [ ] Production hosting configuration.
- [ ] Production deployment.

## Future Direction

The portfolio will continue evolving with a focus on:

- Full-stack engineering.
- Robotics and autonomous systems.
- Linux and open-source experimentation.
- Intelligent software and hardware integration.
- Technical documentation and project case studies.

## Author

**Suraj Kumar**

Aspiring Full-Stack Robotics Systems Engineer

Interested in software engineering, robotics, Linux, and intelligent systems.

- GitHub: [Your GitHub Profile](https://github.com/YOUR_USERNAME)
- Portfolio: Coming soon
- Email: Add your public contact email

---

<p align="center">
  <strong>Suraj.dev</strong>
  <br/>
  Building systems. Exploring technology. Solving problems.
</p>