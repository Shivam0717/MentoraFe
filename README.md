# Mentora Frontend

Mentora is a highly interactive, responsive mentorship platform built to connect students with expert mentors. This frontend service (built with Next.js App Router and React) seamlessly integrates with the Mentora Node.js backend.

The platform provides dedicated, protected views for both **Parents** (who manage students and book lessons) and **Mentors** (who design curricula and schedule lesson instances).

## 🚀 Key Features

### Generalized
- **Secure Authentication**: Integration with the backend's `HttpOnly` JWT cookie system.
- **Role-Based Routing**: Next.js App Router setup dynamically protects parent and mentor dashboards, seamlessly redirecting unauthorized access.
- **Glassmorphic Premium UI**: A highly polished, custom "Slate" theme utilizing backdrop filters, fluid gradients, and premium typography via Vanilla CSS.
- **Micro-Interactions**: Built-in hover states and page transition animations powered by `framer-motion`.

### For Parents (`/dashboard/parent`)
- **My Students**: View active students, and instantly provision new child accounts via an animated slide-down form.
- **Book Lessons**: Browse the marketplace of lessons created by mentors. Select any lesson and seamlessly assign a student to it.

### For Mentors (`/dashboard/mentor`)
- **My Lessons**: A hub to create newly detailed courses and view published offerings.
- **Session Management**: Nested views allowing mentors to take a parent lesson (e.g., "Intro to Algebra") and schedule individual class instances with specific dates, times, and topics.

---

## 🛠️ Technology Stack

- **Framework**: Next.js 15 (React 19) using the App Router
- **Styling**: Vanilla CSS (`app/globals.css`) with custom CSS variable tokens. Layouts rely on CSS Grid & Flexbox instead of heavy utility classes.
- **Animations**: `framer-motion` for layout transitions and structural animations.
- **Icons**: `lucide-react` for crisp, consistent SVG iconography.
- **HTTP Client**: `axios` configured with `withCredentials: true` to handle secure backend HTTP cookies.

---

## ⚙️ Development Workflow & Setup

### Prerequisites
Before running the frontend, ensure the Mentora backend is running locally on port `8000`. The frontend expects API calls to resolve to `http://localhost:8000/api`.

### Installation
1. Navigate to the frontend directory:
   ```bash
   cd mentora
   ```
2. Install the necessary dependencies (React, Framer Motion, Axios, etc.):
   ```bash
   npm install
   ```
3. Start the Next.js development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to `http://localhost:3000`.

---

## 📂 Project Structure

```
mentora/
├── app/
│   ├── globals.css                # Premium theme variables & design system tokens
│   ├── layout.tsx                 # Root layout, wraps application in AuthProvider
│   ├── page.tsx                   # Public landing page (Animated Login/Signup flows)
│   └── dashboard/
│       ├── parent/                # 🛡️ Protected Parent Routes
│       │   ├── layout.tsx         # Renders the Parent DashboardLayout sidebar
│       │   ├── page.tsx           # 'My Students' view
│       │   └── book/page.tsx      # Lesson booking interface
│       └── mentor/                # 🛡️ Protected Mentor Routes
│           ├── layout.tsx         # Renders the Mentor DashboardLayout sidebar
│           ├── page.tsx           # 'My Lessons' view
│           └── sessions/page.tsx  # Dynamic session scheduling
├── components/
│   └── DashboardLayout.tsx        # Responsive Sidebar+Main content wrapper
├── context/
│   └── AuthContext.tsx            # Global state managing user sessions & Route Guarding
└── lib/
    └── axios.ts                   # Centralized Axios instance configuration
```

## 🔒 Security Flow

The frontend relies heavily on the backend's `HttpOnly` cookie strategy to prevent XSS. 
- During login or signup on `app/page.tsx`, the `AuthContext` communicates with the backend. 
- Upon success, the backend sets the secure cookie.
- `AuthContext` makes an initial request to `/auth/me` to hydrate the user state across hard refreshes.
- If the cookie expires or is invalid, API calls fail, triggering a redirect back to the `app/page.tsx` public landing view.
