# CodeSquad 

### Team-Based DSA Challenges and Competition Platform

CodeSquad is a collaborative coding platform designed to help developers improve their Data Structures and Algorithms (DSA) skills through individual problem-solving, team collaboration, coding challenges, and competitive programming competitions.

The platform allows users to create teams, participate in challenges, submit solutions for review, earn points, and compete through leaderboards.

---

## 1. Features

### 1. Authentication and User Profiles
- User registration and login.
- Secure authentication using Supabase Auth.
- Individual user profiles.
- Profile information and coding profile details.

### 2. Team Management
- Create coding teams.
- Join teams using invitation codes.
- Manage team membership.
- Support for team owners, administrators, and members.
- View team details and members.

### 3. DSA Challenge Management
- Browse available coding challenges.
- Create new challenges.
- View challenge descriptions and difficulty levels.
- Organize challenges by category.
- Track challenge availability and deadlines.

### 4. Submission Management
- Submit solutions for coding challenges.
- Track submission status.
- Review submissions.
- Accept or reject submissions with feedback.
- View personal submission history.

### 5. Scoring System
- Award points for accepted submissions.
- Maintain score records using score events.
- Track individual performance.
- Maintain leaderboard rankings.

### 6. Leaderboard
- Individual leaderboard.
- User score history.
- Competition leaderboard.
- Team-based performance tracking.

### 7. Team Competitions
- Create and manage competitions.
- Register teams for competitions.
- Track registered teams and members.
- View competition details and progress.
- Display competition rankings and statistics.

### 8. Dashboard
- Dashboard statistics.
- Submission activity.
- Team information.
- Challenge and competition performance.

---

##  Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend UI |
| TypeScript | Type-safe development |
| Vite | Development server and build tool |
| Tailwind CSS | Styling and responsive UI |
| Supabase | Backend and database |
| PostgreSQL | Relational database |
| Supabase Auth | Authentication |
| React Router | Application routing |
| Lucide React | Icons |
| Recharts | Data visualization |
| Git and GitHub | Version control |

---

##  Project Structure

```text
CodeSquad/
│
├── public/
│
├── supabase/
│   ├── teams.sql
│   ├── team_membership.sql
│   ├── challenges.sql
│   ├── submissions.sql
│   ├── submission_review.sql
│   ├── scoring.sql
│   └── team_competitions.sql
│
├── src/
│   ├── components/
│   │   ├── auth/
│   │   ├── layout/
│   │   ├── competitions/
│   │   └── dashboard/
│   │
│   ├── contexts/
│   │   ├── AuthContext.tsx
│   │   └── ThemeContext.tsx
│   │
│   ├── layouts/
│   │
│   ├── lib/
│   │   ├── supabase.ts
│   │   ├── profileService.ts
│   │   ├── teamService.ts
│   │   ├── challengeService.ts
│   │   ├── submissionService.ts
│   │   ├── scoringService.ts
│   │   ├── leaderboardService.ts
│   │   ├── competitionService.ts
│   │   ├── competitionLeaderboardService.ts
│   │   └── dashboardService.ts
│   │
│   ├── pages/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── profile/
│   │   ├── teams/
│   │   ├── challenges/
│   │   ├── submissions/
│   │   ├── leaderboard/
│   │   └── competitions/
│   │
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
│
├── .env.local
├── .gitignore
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

##  Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git
- A Supabase account

### Step 1: Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/CodeSquad.git
```

### Step 2: Navigate to the Project

```bash
cd CodeSquad
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Configure Supabase

Create a project in [Supabase](https://supabase.com/).

Create a `.env.local` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_key
```

Use the publishable key from your Supabase project settings.

**Important:** Never expose your Supabase service-role key or database password in frontend environment variables or GitHub.

### Step 5: Configure the Database

Execute the SQL scripts in the `supabase/` directory in the Supabase SQL Editor.

Apply the migrations in dependency order, ensuring the base tables exist before dependent modules.

The database uses PostgreSQL tables for:

- User profiles
- Teams and team membership
- Coding challenges
- Submissions
- Score events
- Competitions
- Competition registrations
- Competition member snapshots

Ensure Row Level Security (RLS) policies are enabled and correctly configured.

### Step 6: Start the Development Server

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

---

##  Database Overview

| Table | Description |
|---|---|
| profiles | User profile information |
| teams | Team information |
| team_members | Team membership and roles |
| challenges | DSA challenge details |
| submissions | User challenge submissions |
| score_events | Points awarded for accepted submissions |
| competitions | Competition information |
| competition_teams | Registered competition teams |
| competition_members | Competition participant snapshots |

### Scoring Workflow

1. A user submits a solution.
2. The submission is reviewed.
3. An accepted submission generates a scoring event.
4. Points are recorded in `score_events`.
5. Leaderboard services aggregate points.
6. Individual and competition rankings are displayed.

---

## Security

CodeSquad uses Supabase authentication and PostgreSQL Row Level Security.

Security considerations:

- Authenticated access to protected application routes.
- Database-level access policies.
- User-specific submission access.
- Role-based team permissions.
- Protected environment variables.
- No service-role credentials in frontend code.

---

---

## Project Objective

The primary objective of CodeSquad is to make DSA preparation more collaborative and competitive.

Instead of solving coding problems independently, developers can work together, participate in team competitions, track their progress, and improve their problem-solving abilities through a structured coding environment.

---

## Author

**Suraj Katkar**

B.E. Computer Engineering

GitHub: [@imsuraj018](https://github.com/imsuraj018)

---

## License

This project is currently available for educational and development purposes. Add a formal license before distributing it under specific reuse terms.

---

If you find CodeSquad interesting, consider giving the repository a star!
