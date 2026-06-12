import {
  BarChart3, Bell, BookOpen, CalendarDays, GraduationCap, HelpCircle,
  LayoutDashboard, LogOut, Menu, MessageSquare, ShieldCheck, Users,
  ClipboardCheck, Settings, CreditCard, Target, Monitor, Building2, Heart, X
} from "lucide-react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import clsx from "clsx";
import { getStoredUser, getStoredOrganization, getTerminology, logout } from "../api/client";

const allNavItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, roles: ["superadmin", "org_admin", "coordinator", "teacher", "student", "parent", "proctor"], module: null },
  { to: "/platform", label: "Platform", icon: Building2, roles: ["superadmin"], module: null },
  { to: "/students", label: "Master", icon: Users, roles: ["org_admin", "coordinator", "teacher"], module: null },
  { to: "/attendance", label: "Attendance", icon: ClipboardCheck, roles: ["org_admin", "coordinator", "teacher"], module: "attendance" },
  { to: "/courses", label: "Courses", icon: BookOpen, roles: ["org_admin", "coordinator", "teacher", "student"], module: "courses" },
  { to: "/gradebook", label: "Gradebook", icon: GraduationCap, roles: ["org_admin", "coordinator", "teacher", "student", "parent"], module: "gradebook" },
  { to: "/results", label: "Results", icon: BarChart3, roles: ["org_admin", "coordinator", "teacher", "student", "parent"], module: "gradebook" },
  { to: "/exams", label: "Exams", icon: Monitor, roles: ["org_admin", "coordinator", "teacher", "student", "proctor"], module: "exams" },
  { to: "/skills", label: "Skills", icon: Target, roles: ["org_admin", "coordinator", "teacher", "student"], module: "skills" },
  { to: "/messages", label: "Messages", icon: MessageSquare, roles: ["org_admin", "coordinator", "teacher", "student", "parent"], module: "messages" },
  { to: "/schedule", label: "Schedule", icon: CalendarDays, roles: ["org_admin", "coordinator", "teacher", "student", "parent"], module: "schedule" },
  { to: "/tickets", label: "Requests", icon: HelpCircle, roles: ["org_admin", "coordinator", "teacher", "student", "parent"], module: "tickets" },
  { to: "/proctor", label: "Proctor Hub", icon: Monitor, roles: ["org_admin", "proctor"], module: "proctoring" },
  { to: "/settings", label: "Settings", icon: Settings, roles: ["org_admin"], module: null },
  { to: "/billing", label: "Billing", icon: CreditCard, roles: ["org_admin"], module: null }
];

export function AppLayout() {
  const [open, setOpen] = useState(false);
  const user = getStoredUser() ?? { name: "Demo Admin", email: "admin@org.example", role: "org_admin" as const };
  const org = getStoredOrganization();
  const navigate = useNavigate();
  const location = useLocation();

  const allowedItems = allNavItems.filter((item) => {
    const roleAllowed = item.roles.includes(user.role);
    if (!roleAllowed) return false;
    if (user.role === "superadmin") return true;
    if (item.module) {
      return org?.enabledModules?.includes(item.module) ?? false;
    }
    return true;
  });
  const pageTitle = allowedItems.find((item) => item.to === location.pathname)?.label ?? "Dashboard";

  const platformName = org?.name || "Matru";
  const platformSubtitle = org?.type ? org.type.charAt(0).toUpperCase() + org.type.slice(1) + " Platform" : "Learning Platform";

  return (
    <div className="min-h-screen bg-surface text-ink">
      {/* Mobile overlay backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-ink/40 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={clsx(
          "fixed inset-y-0 left-0 z-40 w-72 border-r border-slate-200/80 bg-white px-4 py-6 transition-transform duration-300 ease-out lg:translate-x-0 flex flex-col h-screen",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Brand Header */}
        <div className="mb-6 px-2">
          <div className="flex items-center gap-3">
            {org?.logoUrl ? (
              <img src={org.logoUrl} alt={platformName} className="h-11 w-11 rounded-xl object-cover shadow-sm" />
            ) : (
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-light text-white shadow-soft">
                <Heart size={22} aria-hidden="true" />
              </div>
            )}
            <div>
              <p className="text-base font-extrabold text-ink tracking-tight">{platformName}</p>
              <p className="text-[11px] text-ink-light/70 font-medium">{platformSubtitle}</p>
            </div>
          </div>
          {/* Tagline — only for Matru default */}
          {!org?.name && (
            <p className="mt-2.5 text-[10px] italic text-secondary font-medium tracking-wide">
              Inspired by the first teacher 'Mother'
            </p>
          )}
        </div>

        {/* Navigation */}
        <nav className="space-y-0.5 flex-1 overflow-y-auto pr-1" aria-label="Primary navigation">
          {allowedItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                clsx(
                  "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition-all duration-200",
                  isActive
                    ? "bg-primary/8 text-primary shadow-sm"
                    : "text-ink-light hover:bg-surface-warm hover:text-ink"
                )
              }
            >
              <item.icon size={18} aria-hidden="true" className="transition-transform duration-200 group-hover:scale-105" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* User footer in sidebar */}
        <div className="mt-4 border-t border-slate-100 pt-4 px-2">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-ink truncate">{user.name}</p>
              <p className="text-[11px] capitalize text-ink-light/70 truncate">{user.role.replace("_", " ")}</p>
            </div>
            <button
              className="rounded-lg p-1.5 text-ink-light/50 hover:bg-danger/10 hover:text-danger transition-all duration-200"
              aria-label="Sign out"
              onClick={() => { logout(); navigate("/login"); }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>

        {/* Mobile close button */}
        <button
          className="absolute top-4 right-4 rounded-lg p-1.5 text-ink-light hover:bg-surface-warm lg:hidden"
          onClick={() => setOpen(false)}
          aria-label="Close navigation"
        >
          <X size={18} />
        </button>
      </aside>

      {/* Main Content */}
      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md lg:px-8">
          <div className="flex items-center gap-3">
            <button className="btn-secondary !px-2 !py-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Open navigation">
              <Menu size={20} />
            </button>
            <div>
              <p className="text-[11px] text-ink-light/60 font-medium">Home / {pageTitle}</p>
              <h1 className="text-lg font-extrabold text-ink">{pageTitle}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="relative rounded-xl border border-slate-200 bg-white p-2 text-ink-light hover:bg-surface-warm hover:text-ink transition-all duration-200" aria-label="Notifications">
              <Bell size={18} />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-secondary animate-pulse" />
            </button>
            <div className="hidden text-right sm:block pl-2">
              <p className="text-sm font-bold text-ink">{user.name}</p>
              <p className="text-[11px] capitalize text-ink-light/70">{user.role.replace("_", " ")}</p>
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
