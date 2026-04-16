import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Dog,
  AlertTriangle,
  ClipboardList,
  Calendar,
  Settings,
  LogOut,
} from "lucide-react";
import { cn } from "../../lib/utils";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../i18n/LanguageContext";

export function Sidebar() {
  const { role, logout, user } = useAuth();
  const { t } = useLanguage();

  const educatorLinks = [
    { to: "/dashboard", label: t("nav.dashboard"), icon: LayoutDashboard },
    { to: "/clients", label: t("nav.clients"), icon: Users },
    { to: "/dogs", label: t("nav.dogs"), icon: Dog },
    { to: "/cases", label: t("nav.behaviorCases"), icon: AlertTriangle },
    { to: "/plans", label: t("nav.trainingPlans"), icon: ClipboardList },
    { to: "/sessions", label: t("nav.sessions"), icon: Calendar },
    { to: "/settings", label: t("nav.settings"), icon: Settings },
  ];

  const portalLinks = [
    { to: "/portal", label: t("nav.dashboard"), icon: LayoutDashboard },
    { to: "/portal/dogs", label: t("nav.myDogs"), icon: Dog },
    { to: "/portal/cases", label: t("nav.behaviorCases"), icon: AlertTriangle },
    { to: "/portal/plans", label: t("nav.trainingPlans"), icon: ClipboardList },
    { to: "/portal/sessions", label: t("nav.sessions"), icon: Calendar },
  ];

  const links = role === "educator" ? educatorLinks : portalLinks;

  return (
    <aside className="flex h-screen w-64 flex-col bg-primary-950 text-white">
      <div className="flex items-center gap-3 border-b border-primary-900 px-4 py-4">
        <img src="/logo-icon.png" alt={t("app.name")} className="h-10 w-10 object-contain" />
        <span className="text-lg font-extrabold tracking-tight text-white">{t("app.name")}</span>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === "/portal"}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors",
                isActive
                  ? "bg-primary-600 text-white"
                  : "text-primary-200 hover:bg-primary-900 hover:text-white"
              )
            }
          >
            <link.icon className="h-5 w-5" />
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-primary-900 px-3 py-4">
        {user && (
          <p className="mb-2 truncate px-3 text-xs text-primary-300">
            {user.first_name} {user.last_name}
          </p>
        )}
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-primary-200 hover:bg-primary-900 hover:text-white"
        >
          <LogOut className="h-5 w-5" />
          {t("auth.signOut")}
        </button>
      </div>
    </aside>
  );
}
