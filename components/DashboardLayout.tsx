"use client";

import { useAuth } from "@/context/AuthContext";
import { LogOut, Users, BookOpen, Menu } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, logout, loading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const pathname = usePathname();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1 }}
          className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full"
        />
      </div>
    );
  }

  if (!user) return null; // Let the AuthProvider handle the redirect

  const navItems =
    user.role === "parent"
      ? [
          { label: "My Students", icon: Users, href: "/dashboard/parent" },
          {
            label: "Book Lessons",
            icon: BookOpen,
            href: "/dashboard/parent/book",
          },
        ]
      : [
          { label: "My Lessons", icon: BookOpen, href: "/dashboard/mentor" },
          {
            label: "Sessions",
            icon: Users,
            href: "/dashboard/mentor/sessions",
          },
        ];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 glass-panel border-b-0 rounded-none sticky top-0 z-50">
        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
          Mentora
        </h1>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2">
          <Menu />
        </button>
      </div>

      {/* Sidebar Navigation */}
      <AnimatePresence>
        {(sidebarOpen ||
          (typeof window !== "undefined" && window.innerWidth >= 768)) && (
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            className={`fixed md:sticky top-0 left-0 h-screen w-64 glass-panel border-r border-y-0 rounded-none p-6 flex flex-col z-40
              ${!sidebarOpen ? "hidden md:flex" : "flex"}
            `}
          >
            <div className="hidden md:block mb-10">
              <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
                Mentora
              </h1>
            </div>

            <nav className="flex-1 space-y-2">
              <div className="mb-6 px-3 py-2 bg-white/5 rounded-lg border border-white/10">
                <div className="flex items-center gap-2">
                  <p className="text-xs text-gray-400 tracking-wider">
                    Signed in as
                  </p>
                  <p className="text-xs text-white uppercase italic tracking-wider font-bold">
                    {user.name}
                  </p>
                </div>
                <p className="text-xs capitalize mt-1 !text-green-500">
                  {user.role}
                </p>
              </div>

              {navItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/10 transition-colors text-gray-300 hover:text-white ${pathname === item.href ? "!bg-white/10 !text-white" : ""}`}
                >
                  <item.icon size={18} />
                  {item.label}
                </a>
              ))}
            </nav>

            <button
              onClick={logout}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-colors mt-auto"
            >
              <LogOut size={18} />
              Sign Out
            </button>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-10 w-full overflow-x-hidden relative">
        {/* Subtle background glow for content area */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/10 blur-[150px] rounded-full pointer-events-none -z-10" />

        {children}
      </main>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
