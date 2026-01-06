"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, LayoutDashboard, Users, BookOpen, MessageSquare, DoorOpen, GraduationCap, LogOut } from "lucide-react";
import { useAuth } from "@/app/auth/hook/useAuth";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menu = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "User", href: "/admin/users", icon: Users },
    { label: "Classes", href: "/admin/classes", icon: BookOpen },
    { label: "Feedback", href: "/admin/feedback", icon: MessageSquare },
    { label: "Room", href: "/admin/room", icon: DoorOpen },
    { label: "Subjects", href: "/admin/subjects", icon: GraduationCap },
  ];

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-gray-50 to-green-50">

      {/* ================= SIDEBAR DESKTOP ================= */}
      <aside
        className="
          w-72 hidden lg:flex flex-col
          bg-gradient-to-b from-green-900 via-green-800 to-green-950
          text-white shadow-2xl
        "
      >
        {/* Logo */}
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shadow-lg">
              <LayoutDashboard className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-xl font-bold tracking-tight">Admin Panel</p>
              <p className="text-xs text-green-300">Management System</p>
            </div>
          </div>
        </div>

        {/* Menu */}
        <nav className="flex-1 p-4 space-y-2">
          {menu.map((m) => {
            const active = pathname === m.href;
            const Icon = m.icon;
            return (
              <Link
                key={m.href}
                href={m.href}
                className={`
                  group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
                  ${active
                    ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg shadow-green-500/30"
                    : "text-green-100 hover:bg-white/10 hover:text-white"
                  }
                `}
              >
                <Icon className={`w-5 h-5 ${active ? "animate-pulse" : "group-hover:scale-110 transition-transform"}`} />
                <span className="font-medium">{m.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 text-green-200 text-xs">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
            <span>System Online</span>
          </div>
          <p className="text-xs text-green-400 mt-3 text-center">© 2025 Admin Dashboard</p>
        </div>
      </aside>

      {/* ================= MOBILE SIDEBAR ================= */}
      {mobileMenuOpen && (
        <>
          {/* Overlay */}
          <div 
            className="lg:hidden fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          
          {/* Sidebar */}
          <aside
            className="
              lg:hidden fixed top-0 left-0 bottom-0 w-72 z-50
              bg-gradient-to-b from-green-900 via-green-800 to-green-950
              text-white shadow-2xl
              flex flex-col
              animate-in slide-in-from-left duration-300
            "
          >
            {/* Logo + Close */}
            <div className="p-6 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shadow-lg">
                  <LayoutDashboard className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-xl font-bold tracking-tight">Admin Panel</p>
                  <p className="text-xs text-green-300">Management System</p>
                </div>
              </div>
              <button 
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Menu */}
            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
              {menu.map((m) => {
                const active = pathname === m.href;
                const Icon = m.icon;
                return (
                  <Link
                    key={m.href}
                    href={m.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`
                      group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
                      ${active
                        ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg shadow-green-500/30"
                        : "text-green-100 hover:bg-white/10 hover:text-white"
                      }
                    `}
                  >
                    <Icon className={`w-5 h-5 ${active ? "animate-pulse" : "group-hover:scale-110 transition-transform"}`} />
                    <span className="font-medium">{m.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Footer */}
            <div className="p-4 border-t border-white/10">
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 text-green-200 text-xs">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
                <span>System Online</span>
              </div>
              <p className="text-xs text-green-400 mt-3 text-center">© 2025 Admin Dashboard</p>
            </div>
          </aside>
        </>
      )}

      {/* ================= MAIN PANEL ================= */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* -------- TOP NAV -------- */}
        <header
          className="
            h-16 sticky top-0 z-30
            bg-white/90 backdrop-blur-xl
            border-b border-gray-200
            shadow-sm
            flex items-center justify-between px-4 lg:px-6
          "
        >
          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu className="w-6 h-6 text-gray-700" />
          </button>

          <h1 className="font-bold text-lg text-transparent bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text">
            Admin Dashboard
          </h1>

          {/* Logout Button */}
          <button
            className="
              flex items-center gap-2 px-4 py-2 rounded-xl 
              bg-gradient-to-r from-red-500 to-red-600 
              text-white font-medium shadow-lg shadow-red-500/30
              hover:shadow-xl hover:scale-105 
              transition-all duration-200
            "
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </header>

        {/* -------- PAGE CONTENT -------- */}
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4 lg:p-6 min-h-[calc(100vh-8rem)]">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}