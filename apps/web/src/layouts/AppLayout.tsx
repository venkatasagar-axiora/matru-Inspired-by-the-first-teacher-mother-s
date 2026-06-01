import {
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  ShieldCheck,
  Users,
  ClipboardCheck
} from "lucide-react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import clsx from "clsx";
import { getStoredUser, logout } from "../api/client";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/students", label: "SIS", icon: Users },
  { to: "/attendance", label: "Attendance", icon: ClipboardCheck },
  { to: "/courses", label: "Courses", icon: BookOpen },
  { to: "/gradebook", label: "Gradebook", icon: GraduationCap },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/messages", label: "Messages", icon: MessageSquare },
  { to: "/schedule", label: "Schedule", icon: CalendarDays },
  { to: "/tickets", label: "Requests", icon: HelpCircle }
];

export function AppLayout() {
  const [open, setOpen] = useState(false);
  const user = getStoredUser() ?? { name: "Demo Admin", email: "admin@school.example", role: "admin" as const };
  const navigate = useNavigate();
  const location = useLocation();
  const pageTitle = navItems.find((item) => item.to === location.pathname)?.label ?? "Dashboard";

  const allowedItems = navItems.filter((item) => {
    if (user.role === "student") {
      return ["/", "/courses", "/gradebook", "/messages", "/schedule"].includes(item.to);
    }
    if (user.role === "parent") {
      return ["/", "/gradebook", "/messages", "/schedule", "/tickets"].includes(item.to);
    }
    return true; // Admin and Teacher see all links
  });

  return (
    <div className="min-h-screen bg-surface text-slate-950">
      <aside
        className={clsx(
          "fixed inset-y-0 left-0 z-40 w-72 border-r border-slate-200 bg-white px-4 py-5 transition-transform lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary text-white">
            <ShieldCheck size={24} aria-hidden="true" />
          </div>
          <div>
            <p className="text-base font-extrabold">K12 Platform</p>
            <p className="text-xs text-slate-500">School OS</p>
          </div>
        </div>
        <nav className="space-y-1" aria-label="Primary navigation">
          {allowedItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                clsx(
                  "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold transition",
                  isActive ? "bg-indigo-50 text-primary" : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                )
              }
            >
              <item.icon size={18} aria-hidden="true" />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur lg:px-8">
          <div className="flex items-center gap-3">
            <button className="btn-secondary px-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Open navigation">
              <Menu size={20} />
            </button>
            <div>
              <p className="text-xs text-slate-500">Home / {pageTitle}</p>
              <h1 className="text-xl font-extrabold text-slate-950">{pageTitle}</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative rounded-md border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50" aria-label="Notifications">
              <Bell size={19} />
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-danger" />
            </button>
            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold">{user.name}</p>
              <p className="text-xs capitalize text-slate-500">{user.role}</p>
            </div>
            <button
              className="rounded-md border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
              aria-label="Sign out"
              onClick={() => {
                logout();
                navigate("/login");
              }}
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
