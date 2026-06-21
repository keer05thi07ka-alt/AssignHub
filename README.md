# 📋 AssignHub — Role-Based Assignment Management App

<p align="center">
  <img src="https://img.shields.io/badge/AssignHub-Role--Based%20Assignment%20Manager-7c3aed?style=for-the-badge&logo=bookstack&logoColor=white" alt="AssignHub Badge" />
  <img src="https://img.shields.io/badge/React-Vite-61dafb?style=for-the-badge&logo=react&logoColor=white" alt="React" />
  <img src="https://img.shields.io/badge/Role--Based-Auth-10b981?style=for-the-badge" alt="Role Based" />
</p>

**AssignHub** is a secure, role-based assignment management web application designed to bridge the gap between educators and students with a controlled, permission-driven environment.

Unlike a typical LMS where any registered student can access all content, AssignHub introduces an **admin-gated access layer** — a student must first register, then wait for the admin to explicitly approve their access before they can view or attempt any assignment.

---

## 🌟 The Problem It Solves

In most educational setups, assignment distribution is chaotic:
- Shared over WhatsApp, open Google Classroom links, or email threads
- No control over *who* accessed what
- No structured submission tracking
- No way to restrict access to specific students

**AssignHub** solves all of this with a clean access-control architecture.

---

## 🚀 Core Features

### 👨‍🏫 Admin Portal
| Feature | Description |
|---------|-------------|
| **Secure Dashboard** | Analytics: total students, pending approvals, submissions, completion % |
| **Pending Approvals** | Real-time list of students awaiting review — approve or reject with one click |
| **Upload Assignment** | Rich-text, file upload (any format), or external link with a deadline picker |
| **Assign to All or Specific** | Admin's choice: broadcast to all approved students or hand-pick individuals |
| **Submission Tracker** | Live table: who submitted, who's pending, who's overdue — with file/text preview |
| **Student Management** | Full registry with search/filter, status management (approve/revoke anytime) |

### 🎓 Student Portal
| Feature | Description |
|---------|-------------|
| **Dashboard** | All assigned work with status badges: Pending, Submitted, Overdue |
| **Assignment Detail** | View instructions, download files, visit external links |
| **Submission** | Upload **any file type** OR write a text answer — with live upload progress |
| **Notifications** | Inbox for approval/rejection alerts and new assignment announcements |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 19 + Vite 8 |
| **Routing** | React Router DOM v7 |
| **Styling** | Vanilla CSS — white & lavender light theme, glassmorphism cards |
| **Icons** | React Icons (Remix Icon set) |
| **Notifications** | React Toastify |
| **Desktop** | Electron (optional wrapper) |

---

## 📁 Project Structure

```
assignhub/
├── src/
│   ├── components/
│   │   ├── AdminSidebar.jsx      # Collapsible admin navigation
│   │   ├── StudentSidebar.jsx    # Student navigation with notification badge
│   │   ├── ProtectedRoute.jsx    # Role guard (admin/student/pending/rejected)
│   │   └── layouts/
│   │       ├── AdminLayout.jsx   # Admin page wrapper with sidebar
│   │       └── StudentLayout.jsx # Student page wrapper with sidebar
│   ├── context/
│   │   └── AuthContext.jsx       # Global auth state (user + role profile)
│   ├── pages/
│   │   ├── LandingPage.jsx       # Marketing landing page with animated orbs
│   │   ├── InitialSetup.jsx      # One-time admin seed page (/setup)
│   │   ├── FirebaseSetupWarning.jsx  # Setup wizard shown when .env is missing
│   │   ├── auth/
│   │   │   ├── AdminLogin.jsx    # Admin login form
│   │   │   ├── StudentLogin.jsx  # Student login form
│   │   │   ├── StudentRegister.jsx   # Student registration (name, roll, email)
│   │   │   └── PendingApproval.jsx   # Blocked screen (pending/rejected states)
│   │   ├── admin/
│   │   │   ├── AdminDashboard.jsx    # Stats, completion ring, activity feed
│   │   │   ├── PendingApprovals.jsx  # Approve / reject student requests
│   │   │   ├── UploadAssignment.jsx  # Assignment creation wizard
│   │   │   ├── AssignmentList.jsx    # All assignments with completion bars
│   │   │   ├── SubmissionTracker.jsx # Per-assignment submission status table
│   │   │   └── StudentManagement.jsx # Student registry with search & filters
│   │   └── student/
│   │       ├── StudentDashboard.jsx      # Assignment list with status badges
│   │       ├── AssignmentDetail.jsx      # View + submit (file or text)
│   │       └── StudentNotifications.jsx  # Notification inbox
│   ├── styles/
│   │   ├── Auth.css       # Login/register form styles
│   │   ├── Layout.css     # Sidebar + main layout structure
│   │   └── Sidebar.css    # Navigation panel styles
│   ├── index.css          # Design system: white/lavender tokens, cards, buttons
│   ├── App.jsx            # Route map and role-protected route definitions
│   └── main.jsx           # App entry point
├── electron/
│   └── main.cjs           # Electron desktop app wrapper
├── public/                # Static assets
├── index.html             # App HTML shell
├── vite.config.js         # Vite build config
└── package.json           # Scripts and dependencies
```

---

## ⚙️ Getting Started

### Prerequisites
- **Node.js** 18.x or later → [Download](https://nodejs.org/)

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Dev Server
```bash
npm run dev
```
Open your browser at **http://localhost:5173**

### 3. First-Time Admin Setup
Navigate to:
```
http://localhost:5173/setup
```
This one-time page lets you create the single administrator account. Once created, the route locks itself automatically.

### 4. Build for Production
```bash
npm run build
```

### 5. Run as Desktop App (Electron)
```bash
# Start Vite dev server first:
npm run dev

# Then in a new terminal, launch Electron:
npm run electron
```

---

## 🔐 Role & Access Flow

```
User visits app
      │
      ├── Admin → /admin/login → Admin Dashboard
      │              (secure, single admin account)
      │
      └── Student → /student/register
                        │
                        ▼
              Status: PENDING (blocked login)
                        │
                   Admin reviews
                        │
              ┌─────────┴─────────┐
           APPROVED            REJECTED
              │                    │
      Student Dashboard      Rejection screen
    (sees assigned work)
```

---

## 🎨 Design System

| Token | Value |
|-------|-------|
| Background | `#f5f4fb` (light lavender-white) |
| Surface / Cards | `#ffffff` (pure white) |
| Primary | `#7c3aed` (violet-purple) |
| Accent | `#6366f1` (indigo) |
| Text Primary | `#1e1b4b` (dark indigo) |
| Border | `rgba(124, 58, 237, 0.12)` |
| Typography | **Inter** — Google Fonts |

Cards use **glassmorphism** with `backdrop-filter: blur`, hover lift effects, and smooth animated transitions.

---

## 📄 License

Built for educational and demonstration purposes. Free to use and modify.

---

<p align="center">
  Made with ❤️ for educators who demand control<br/>
  <strong>AssignHub — Zero Chaos. Full Control.</strong>
</p>
