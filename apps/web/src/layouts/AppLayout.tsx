import {
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  CreditCard,
  Building2,
  GraduationCap,
  Heart,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Monitor,
  Settings,
  Target,
  Trophy,
  Users,
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  AlertTriangle,
  Info,
  Clock,
  User
} from "lucide-react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import clsx from "clsx";
import { getStoredUser, getStoredOrganization, getTerminology, logout } from "../api/client";

// Mock notifications data
const mockNotifications: Notification[] = [
  {
    id: 'notif_001',
    title: 'New Student Enrollment',
    message: 'Emma Thompson has been successfully enrolled in Grade 10',
    type: 'success',
    timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    read: false,
    link: '/students',
    icon: 'Users'
  },
  {
    id: 'notif_002',
    title: 'Attendance Alert',
    message: '5 students in Grade 10 have been marked absent today',
    type: 'warning',
    timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    read: false,
    link: '/attendance',
    icon: 'AlertTriangle'
  },
  {
    id: 'notif_003',
    title: 'Upcoming Parent-Teacher Meeting',
    message: 'Parent-Teacher conference scheduled for tomorrow at 2:00 PM',
    type: 'info',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    read: false,
    link: '/calendar',
    icon: 'Calendar'
  },
  {
    id: 'notif_004',
    title: 'Assignment Submitted',
    message: 'James Rodriguez has submitted his Calculus final exam',
    type: 'success',
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    read: true,
    link: '/gradebook',
    icon: 'BookOpen'
  },
  {
    id: 'notif_005',
    title: 'System Maintenance',
    message: 'System will be down for maintenance on Saturday at 10:00 PM',
    type: 'warning',
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    read: true,
    link: '/settings',
    icon: 'AlertTriangle'
  },
  {
    id: 'notif_006',
    title: 'New Teacher Onboarded',
    message: 'Dr. Sarah Johnson has been assigned as Physics teacher for Grade 11',
    type: 'info',
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    read: true,
    link: '/teachers',
    icon: 'User'
  },
  {
    id: 'notif_007',
    title: 'Exam Schedule Published',
    message: 'Mid-term examination schedule has been published for all grades',
    type: 'info',
    timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    read: true,
    link: '/exams',
    icon: 'Clock'
  }
];

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'warning' | 'info';
  timestamp: string;
  read: boolean;
  link: string;
  icon: string;
}

const allNavItems = [
  {
    to: "/",
    label: "Dashboard",
    icon: LayoutDashboard,
    roles: ["superadmin", "org_admin", "coordinator", "teacher", "student", "parent", "proctor"],
    module: null,
  },

  {
    to: "/platform",
    label: "Platform",
    icon: Building2,
    roles: ["superadmin"],
    module: null,
  },

  {
    to: "/students",
    label: "Master",
    icon: Users,
    roles: ["org_admin", "coordinator", "teacher"],
    module: null,
  },

  {
    to: "/attendance",
    label: "Attendance",
    icon: ClipboardCheck,
    roles: ["org_admin", "coordinator", "teacher"],
    module: "attendance",
  },

  {
    to: "/courses",
    label: "Courses",
    icon: BookOpen,
    roles: ["org_admin", "coordinator", "teacher", "student"],
    module: "courses",
  },

  {
    to: "/gradebook",
    label: "Gradebook",
    icon: GraduationCap,
    roles: ["org_admin", "coordinator", "teacher", "student", "parent"],
    module: "gradebook",
  },

  {
    to: "/analytics",
    label: "Analytics",
    icon: Activity,
    roles: ["org_admin", "coordinator", "teacher"],
    module: "gradebook",
  },

  {
    to: "/report-card",
    label: "Report Card",
    icon: Trophy,
    roles: ["org_admin", "coordinator", "teacher", "student", "parent"],
    module: "gradebook",
  },

  {
    to: "/results",
    label: "Results",
    icon: BarChart3,
    roles: ["org_admin", "coordinator", "teacher", "student", "parent"],
    module: "gradebook",
  },

  {
    to: "/exams",
    label: "Exams",
    icon: Monitor,
    roles: ["org_admin", "coordinator", "teacher", "student", "proctor"],
    module: "exams",
  },

  {
    to: "/skills",
    label: "Skills",
    icon: Target,
    roles: ["org_admin", "coordinator", "teacher", "student"],
    module: "skills",
  },

  {
    to: "/messages",
    label: "Messages",
    icon: MessageSquare,
    roles: ["org_admin", "coordinator", "teacher", "student", "parent"],
    module: "messages",
  },

  {
    to: "/schedule",
    label: "Schedule",
    icon: CalendarDays,
    roles: ["org_admin", "coordinator", "teacher", "student", "parent"],
    module: "schedule",
  },

  {
    to: "/tickets",
    label: "Requests",
    icon: HelpCircle,
    roles: ["org_admin", "coordinator", "teacher", "student", "parent"],
    module: "tickets",
  },

  {
    to: "/proctor",
    label: "Proctor Hub",
    icon: Monitor,
    roles: ["org_admin", "proctor"],
    module: "proctoring",
  },

  {
    to: "/settings",
    label: "Settings",
    icon: Settings,
    roles: ["org_admin"],
    module: null,
  },

  {
    to: "/billing",
    label: "Billing",
    icon: CreditCard,
    roles: ["org_admin"],
    module: null,
  },
];

export function AppLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);
  const [unreadCount, setUnreadCount] = useState(0);
  
  const user = getStoredUser() ?? { name: "Demo Admin", email: "admin@org.example", role: "org_admin" as const };
  const org = getStoredOrganization();
  const navigate = useNavigate();
  const location = useLocation();

  // Calculate unread count
  useEffect(() => {
    const count = notifications.filter(n => !n.read).length;
    setUnreadCount(count);
  }, [notifications]);

  const allowedItems = allNavItems.filter((item) => {
    const roleAllowed = item.roles.includes(user.role);
    if (!roleAllowed) return false;
    if (user.role === "superadmin") return true;
    if (item.module && org) {
      return org.enabledModules.includes(item.module);
    }
    return true; 
  });
  const pageTitle = allowedItems.find((item) => item.to === location.pathname)?.label ?? "Dashboard";

  const platformName = org?.name || "Matru";
  const platformSubtitle = org?.type ? org.type.charAt(0).toUpperCase() + org.type.slice(1) + " Platform" : "Learning Platform";

  const getIcon = (iconName: string) => {
    const icons: Record<string, any> = {
      Users,
      AlertTriangle,
      BookOpen,
      User,
      Clock,
      Info
    };
    return icons[iconName] || Info;
  };

  const getTypeStyles = (type: string) => {
    const styles: Record<string, { bg: string; text: string; border: string; dot: string }> = {
      success: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-100', dot: 'bg-emerald-500' },
      warning: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-100', dot: 'bg-amber-500' },
      info: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-100', dot: 'bg-blue-500' }
    };
    return styles[type] || styles.info;
  };

  const getTypeIcon = (type: string) => {
    const icons: Record<string, any> = {
      success: CheckCircle,
      warning: AlertTriangle,
      info: Info
    };
    return icons[type] || Info;
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const handleMarkAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications(prev =>
      prev.map(n => ({ ...n, read: true }))
    );
  };

  const handleRemove = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.read) {
      handleMarkAsRead(notification.id);
    }
    setIsNotificationOpen(false);
    navigate(notification.link);
  };

  return (
    <div className="min-h-screen bg-surface text-ink">
      {/* Sidebar */}
      <aside
        className={clsx(
          "fixed inset-y-0 left-0 z-40 border-r border-slate-200/80 bg-white px-3 py-6 transition-all duration-300 ease-out flex flex-col h-screen",
          isCollapsed ? "w-20" : "w-72"
        )}
      >
        {/* Brand Header */}
        <div className={clsx(
          "mb-6 px-2 flex items-center",
          isCollapsed ? "justify-center" : "justify-between"
        )}>
          <div className={clsx(
            "flex items-center gap-3",
            isCollapsed && "justify-center w-full"
          )}>
            {org?.logoUrl ? (
              <img src={org.logoUrl} alt={platformName} className="h-11 w-11 rounded-xl object-cover shadow-sm flex-shrink-0" />
            ) : (
              <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-light text-white shadow-soft">
                <Heart size={22} aria-hidden="true" />
              </div>
            )}
            {!isCollapsed && (
              <div className="overflow-hidden">
                <p className="text-base font-extrabold text-ink tracking-tight truncate">{platformName}</p>
                <p className="text-[11px] text-ink-light/70 font-medium truncate">{platformSubtitle}</p>
              </div>
            )}
          </div>
          
          {/* Toggle button */}
          <button
            className={clsx(
              "rounded-lg p-1.5 text-ink-light/50 hover:bg-surface-warm hover:text-ink transition-all duration-200 flex-shrink-0",
              isCollapsed && "hidden"
            )}
            onClick={() => setIsCollapsed(!isCollapsed)}
            aria-label="Toggle sidebar"
          >
            <ChevronLeft size={18} />
          </button>
        </div>

        {/* Tagline — only for Matru default */}
        {!org?.name && !isCollapsed && (
          <p className="mb-4 text-[10px] italic text-secondary font-medium tracking-wide px-2">
            Inspired by the first teacher 'Mother'
          </p>
        )}

        {/* Navigation */}
        <nav className="space-y-0.5 flex-1 overflow-y-auto pr-1" aria-label="Primary navigation">
          {allowedItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                clsx(
                  "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition-all duration-200",
                  isActive
                    ? "bg-primary/8 text-primary shadow-sm"
                    : "text-ink-light hover:bg-surface-warm hover:text-ink",
                  isCollapsed && "justify-center px-2"
                )
              }
            >
              <item.icon size={18} aria-hidden="true" className={clsx(
                "transition-transform duration-200 group-hover:scale-105 flex-shrink-0",
                isCollapsed && "text-xl"
              )} />
              {!isCollapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User footer in sidebar */}
        <div className="mt-4 border-t border-slate-100 pt-4 px-2">
          <div className={clsx(
            "flex items-center gap-3",
            isCollapsed && "justify-center"
          )}>
            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm">
              {user.name.charAt(0).toUpperCase()}
            </div>
            {!isCollapsed && (
              <>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-ink truncate">{user.name}</p>
                  <p className="text-[11px] capitalize text-ink-light/70 truncate">{user.role.replace("_", " ")}</p>
                </div>
                <button
                  className="rounded-lg p-1.5 text-ink-light/50 hover:bg-danger/10 hover:text-danger transition-all duration-200 flex-shrink-0"
                  aria-label="Sign out"
                  onClick={() => { logout(); navigate("/login"); }}
                >
                  <LogOut size={16} />
                </button>
              </>
            )}
            {isCollapsed && (
              <button
                className="rounded-lg p-1.5 text-ink-light/50 hover:bg-danger/10 hover:text-danger transition-all duration-200"
                aria-label="Sign out"
                onClick={() => { logout(); navigate("/login"); }}
              >
                <LogOut size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Expand button when collapsed */}
        {isCollapsed && (
          <button
            className="mt-4 rounded-lg p-2 text-ink-light/50 hover:bg-surface-warm hover:text-ink transition-all duration-200 w-full flex justify-center"
            onClick={() => setIsCollapsed(false)}
            aria-label="Expand sidebar"
          >
            <ChevronRight size={18} />
          </button>
        )}
      </aside>

      {/* Main Content */}
      <div className={clsx(
        "transition-all duration-300",
        isCollapsed ? "lg:pl-20" : "lg:pl-72"
      )}>
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md lg:px-8">
          <div className="flex items-center gap-3">
            <button 
              className="btn-secondary !px-2 !py-2 lg:hidden" 
              onClick={() => setIsCollapsed(!isCollapsed)} 
              aria-label="Toggle navigation"
            >
              <Menu size={20} />
            </button>
            <div>
              <p className="text-[11px] text-ink-light/60 font-medium">Home / {pageTitle}</p>
              <h1 className="text-lg font-extrabold text-ink">{pageTitle}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Notification Bell */}
            <div className="relative">
              <button
                className="relative rounded-xl border border-slate-200 bg-white p-2 text-ink-light hover:bg-surface-warm hover:text-ink transition-all duration-200"
                aria-label="Notifications"
                onClick={() => setIsNotificationOpen(!isNotificationOpen)}
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-secondary text-[10px] font-bold text-white animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown */}
              {isNotificationOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setIsNotificationOpen(false)}
                  />
                  <div className="absolute right-0 top-12 z-50 w-96 max-h-[500px] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl animate-scale-in">
                    <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white/95 backdrop-blur-sm px-4 py-3">
                      <h3 className="font-extrabold text-ink">Notifications</h3>
                      <div className="flex gap-2">
                        {unreadCount > 0 && (
                          <button
                            onClick={handleMarkAllAsRead}
                            className="text-xs font-bold text-primary hover:text-primary-dark transition-colors"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {notifications.length === 0 ? (
                        <div className="py-8 text-center text-slate-400">
                          <Bell size={32} className="mx-auto mb-2 opacity-50" />
                          <p className="text-sm font-medium">No notifications</p>
                        </div>
                      ) : (
                        notifications.map((notification) => {
                          const Icon = getIcon(notification.icon);
                          const TypeIcon = getTypeIcon(notification.type);
                          const styles = getTypeStyles(notification.type);
                          
                          return (
                            <div
                              key={notification.id}
                              className={clsx(
                                "group flex items-start gap-3 px-4 py-3 hover:bg-slate-50 transition-all cursor-pointer",
                                !notification.read && "bg-blue-50/50"
                              )}
                              onClick={() => handleNotificationClick(notification)}
                            >
                              <div className={clsx(
                                "flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border",
                                styles.bg,
                                styles.border
                              )}>
                                <Icon size={18} className={styles.text} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                  <p className="text-sm font-bold text-ink truncate">{notification.title}</p>
                                  <div className="flex items-center gap-1 flex-shrink-0">
                                    {!notification.read && (
                                      <span className={clsx("h-2 w-2 rounded-full", styles.dot)} />
                                    )}
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleRemove(notification.id);
                                      }}
                                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-slate-200 rounded"
                                    >
                                      <X size={14} className="text-slate-400" />
                                    </button>
                                  </div>
                                </div>
                                <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">{notification.message}</p>
                                <div className="flex items-center gap-2 mt-1.5">
                                  <TypeIcon size={12} className={styles.text} />
                                  <span className="text-[10px] text-slate-400 font-medium">
                                    {formatTimestamp(notification.timestamp)}
                                  </span>
                                  {!notification.read && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleMarkAsRead(notification.id);
                                      }}
                                      className="text-[10px] text-primary hover:text-primary-dark font-medium ml-auto"
                                    >
                                      Mark read
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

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