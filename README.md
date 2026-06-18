# University Thesis & Research Management System (UTRMS)

UTRMS is a premium, full-stack academic administration system built with **Next.js 15**, **TypeScript**, **Tailwind CSS**, and **Prisma ORM**, backed by a **MySQL 8.0 / MariaDB** database. 

This project is specifically designed to demonstrate **Advanced Database Management Systems (ADBMS)** principles. The database is the core engine enforcing business logic (via triggers, check constraints, composite keys, and stored procedures) while the web UI provides a modern, glassmorphic visualization layer.

---

## 🏛️ System Architecture

The project follows a standard three-tier architecture, emphasizing strict data integrity and separation of concerns:

```text
┌────────────────────────────────────────────────────────┐
│               1. Presentation Layer (UI)               │
│  - Next.js 15 Client & Server Components               │
│  - Custom Tailwind CSS & Glassmorphism Design           │
│  - Frontend State Management (Zustand Session Cache)   │
└───────────────────────────┬────────────────────────────┘
                            │
                            │ (Server Actions & Form Submissions)
                            ▼
┌────────────────────────────────────────────────────────┐
│             2. Business Logic Layer (Server)           │
│  - Route Security Middleware (NextAuth Roles Check)    │
│  - Secure Password Hashing (SHA-256 Crypto)            │
│  - DB Services Layer (Custom SQL & Query Transactions)  │
└───────────────────────────┬────────────────────────────┘
                            │
                            │ (Prisma MariaDB Adapter Connection)
                            ▼
┌────────────────────────────────────────────────────────┐
│         3. Database Engine Layer (MySQL/MariaDB)       │
│  - Strong Integrity (Composite Keys & Check Constraints)│
│  - Business Rules Automation (Stored Procedures)       │
│  - Sequential Verification Triggers (Document Version)  │
│  - Automated Auditing Triggers (AuditLog Trails)       │
│  - Real-time Reports (Custom Database SQL Views)       │
└────────────────────────────────────────────────────────┘
```


1. **Presentation Layer (Frontend)**: Styled with custom vanilla CSS and Tailwind CSS classes implementing a sleek slate-based dark academic theme.
2. **Logic & Transaction Layer (Backend)**: Next.js 15 Server Actions run atomic database queries, while route-level middleware protects students, faculty, and admin routes based on NextAuth session credentials.
3. **Database Engine Layer (Persistence)**: Custom MySQL objects maintain data isolation, constraints, and audit trails.

---

## 🛠️ Technology Stack

*   **Framework**: Next.js 15 (App Router, Server Actions, Server Components)
*   **Database Client / ORM**: Prisma ORM (custom-configured using adapter client configurations)
*   **Database**: MySQL 8.0 / MariaDB
*   **Styling**: Tailwind CSS (Dark theme with custom color tokens)
*   **Authentication**: NextAuth.js (with encrypted SHA-256 credentials authorization)
*   **Icons**: Lucide React

---

## 📊 Database Architecture & ADBMS Showcase

### 1. Composite Keys & Relationships
To map complex multi-entity associations without synthetic keys, the database utilizes composite primary keys:
*   `ThesisMember` (`@@id([thesisId, studentId])`): Maps multiple students to a group thesis project.
*   `SupervisorAssignment` (`@@id([thesisId, facultyId])`): Configures supervisors and co-supervisors assigned to a thesis.
*   `ReviewerAssignment` (`@@id([thesisId, facultyId])`): Connects draft checking examiners to a thesis.
*   `VivaPanel` (`@@id([vivaId, facultyId])`): Couples multiple faculty board members to a viva defense exam.

### 2. Advanced Check Constraints
Enforced natively at the database level (in `migration.sql`):
*   `chk_student_cgpa CHECK`: Restricts student cumulative GPA to values strictly between `0.0` and `10.0`.
*   `chk_evaluation_grade CHECK`: restrains the letter grades column to `'A'`, `'B'`, `'C'`, `'D'`, or `'F'`.

### 3. Database Triggers
*   `Document_Before_Insert`: Enforces strict sequential version progression (`v1 -> v2 -> v3...`) for uploads. If a user tries to skip versions or overwrite an existing draft, the trigger raises a `SIGNAL SQLSTATE '45000'` exception and cancels the insert.
*   `Thesis_After_Update`: Automatically tracks and audits modifications to thesis titles and statuses, logging changes into the `AuditLog` table.
*   `Thesis_Before_Update`: Automates timestamp tracking for document edits.

### 4. Stored Procedures
*   `CalculateGrade(thesis_id)`: Aggregates presentation, report, and viva marks, calculates the final total, maps it to a letter grade, and updates the evaluation table.
*   `ThesisProgress(thesis_id, OUT percentage)`: Calculates the overall completion percentage of a project based on the count of finished milestones.
*   `AssignSupervisor(thesis_id, faculty_id, type)`: Securely upserts supervisor relations and logs the assignment activity.

### 5. Custom SQL Views
*   `StudentProgressView`: Maps student profiles, project details, and milestone progress percentages.
*   `FacultyWorkloadView`: Tallies active thesis supervisions per professor.
*   `PendingReviewView`: Lists outstanding document revisions awaiting faculty grading.
*   `UpcomingVivaView`: Details upcoming defense schedules and locations.

### 6. Database Indexing
Optimizes retrieval performance for key search constraints:
*   `idx_thesis_status` on `Thesis(status)`
*   `idx_review_reviewDate` on `Review(reviewDate)`
*   `idx_viva_vivaDate` on `Viva(vivaDate)`

---

## 📁 Project Structure

```text
Thesis_System/
├── prisma/
│   ├── migrations/             # Custom SQL migrations (procedures, views, triggers)
│   ├── schema.prisma           # Prisma entity definition schema
│   └── seed.ts                 # Database seeding configuration script
├── src/
│   ├── app/                    # Next.js workspace routes
│   │   ├── admin/              # Admin-specific modules & dashboard
│   │   ├── faculty/            # Faculty reviews & supervision modules
│   │   ├── student/            # Student portal, thesis registration & uploads
│   │   ├── login/              # Portal credentials entry form
│   │   └── page.tsx            # Portal redirection controller
│   ├── components/
│   │   └── shared/             # Reusable UI layouts & sidebars
│   ├── lib/
│   │   ├── auth.ts             # Credentials verification logic
│   │   ├── prisma.ts           # Configured MariaDB client adapter
│   │   └── store.ts            # Frontend client state
│   ├── services/
│   │   ├── actions.ts          # Server actions calling stored procedures & views
│   │   └── dbService.ts        # Database access utilities & custom query executions
│   └── middleware.ts           # Role-based route interception & protection
├── prisma.config.ts            # Schema and migration path configuration
├── tailwind.config.ts          # Styling tokens
└── package.json                # Project dependencies
```

---

## 🚀 Installation & Local Setup

### Prerequisites
*   Node.js (v18+)
*   MySQL 8.0 / MariaDB Server (running on port `3306`)

### 1. Environment Configuration
Create a `.env` file in the root directory and configure your credentials:
```env
DATABASE_URL="mysql://your_db_user:your_db_password@localhost:3306/utrms"
NEXTAUTH_SECRET="your-generated-jwt-secret-string-here"
NEXTAUTH_URL="http://localhost:3000"
```

### 2. Database Initialization
Install dependencies, run the database migrations (which apply the tables, views, procedures, and triggers), and seed the default accounts:
```bash
# Install packages
npm install

# Run Prisma Migrations
npx prisma migrate dev --name init

# Seed Database
npx prisma db seed
```

### 3. Run Development Server
Start the Next.js development server locally:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔑 Preset Demo Accounts

For easy testing, utilize the quick-login buttons at the bottom of the portal entry page, or log in with these credentials:

| Role | Username / Email | Password |
| :--- | :--- | :--- |
| **Student** | `student1@utrms.edu` | `student123` |
| **Faculty** | `faculty1@utrms.edu` | `faculty123` |
| **Admin** | `admin@utrms.edu` | `admin123` |

---

## 📸 Project Walkthrough & Screenshots

*Note: Please save your screenshots as `login.png`, `student_dashboard.png`, `faculty_dashboard.png`, and `admin_dashboard.png` inside the `public/images/` folder.*

### 1. Portal Login Screen
![UTRMS Portal Login Screen](public/images/login.png)

### 2. Student Dashboard & Version Uploads
![UTRMS Student Dashboard](public/images/student_dashboard.png)

### 3. Faculty Review Submissions
![UTRMS Faculty Dashboard](public/images/faculty_dashboard.png)

### 4. Administrator Views & Audit Reports
![UTRMS Admin Dashboard](public/images/admin_dashboard.png)

