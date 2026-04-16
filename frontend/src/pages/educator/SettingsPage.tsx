import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Globe,
  Shield,
  Plus,
  UserCheck,
  UserX,
  Check,
} from "lucide-react";
import { adminApi, type AdminUser } from "../../api/admin";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { useLanguage, type Locale } from "../../i18n/LanguageContext";
import { formatDate } from "../../lib/utils";
import { cn } from "../../lib/utils";

const tabs = [
  { id: "language", icon: Globe },
  { id: "users", icon: Shield },
] as const;

type TabId = (typeof tabs)[number]["id"];

const LANGUAGES: { code: Locale; labelKey: string; flag: string }[] = [
  { code: "en", labelKey: "settings.english", flag: "🇺🇸" },
  { code: "es", labelKey: "settings.spanish", flag: "🇪🇸" },
];

export function SettingsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { locale, setLocale, t } = useLanguage();

  const activeTab = (searchParams.get("tab") as TabId) || "language";
  const setActiveTab = (tab: TabId) => setSearchParams({ tab });

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [toggling, setToggling] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (activeTab === "users") {
      setLoadingUsers(true);
      adminApi
        .listUsers()
        .then((res) => setUsers(res.data))
        .finally(() => setLoadingUsers(false));
    }
  }, [activeTab]);

  const handleToggleActive = async (user: AdminUser) => {
    setToggling(user.id);
    try {
      await adminApi.toggleActive(user.id, !user.is_active);
      const res = await adminApi.listUsers();
      setUsers(res.data);
    } finally {
      setToggling(null);
    }
  };

  const handleLanguageChange = (code: Locale) => {
    setLocale(code);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const tabLabels: Record<TabId, string> = {
    language: t("settings.language"),
    users: t("settings.adminUsers"),
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{t("settings.title")}</h1>
        <p className="mt-1 text-sm text-gray-500">{t("settings.description")}</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex gap-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-2 border-b-2 px-1 py-3 text-sm font-semibold transition-colors",
                activeTab === tab.id
                  ? "border-primary-600 text-primary-600"
                  : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700",
              )}
            >
              <tab.icon className="h-4 w-4" />
              {tabLabels[tab.id]}
            </button>
          ))}
        </nav>
      </div>

      {/* Language Tab */}
      {activeTab === "language" && (
        <div className="max-w-2xl space-y-4">
          <Card>
            <CardHeader>
              <h3 className="text-sm font-semibold">{t("settings.selectLanguage")}</h3>
              <p className="text-xs text-gray-400">
                {t("settings.languageDescription")}
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => handleLanguageChange(lang.code)}
                    className={cn(
                      "flex w-full items-center gap-4 rounded-lg border-2 p-4 text-left transition-colors",
                      locale === lang.code
                        ? "border-primary-600 bg-primary-50"
                        : "border-gray-200 hover:border-gray-300 hover:bg-gray-50",
                    )}
                  >
                    <span className="text-2xl">{lang.flag}</span>
                    <span className="flex-1 font-semibold text-gray-900">
                      {t(lang.labelKey)}
                    </span>
                    {locale === lang.code && (
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-600">
                        <Check className="h-4 w-4 text-white" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
              {saved && (
                <div className="mt-4 flex items-center gap-2 rounded-lg bg-green-50 px-4 py-2 text-sm font-medium text-green-700">
                  <Check className="h-4 w-4" />
                  {t("settings.languageSaved")}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Admin Users Tab */}
      {activeTab === "users" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">{t("admin.subtitle")}</p>
            <Button onClick={() => navigate("/settings/users/new")}>
              <Plus className="mr-2 h-4 w-4" />
              {t("admin.addAdmin")}
            </Button>
          </div>

          {loadingUsers ? (
            <div className="flex h-40 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600" />
            </div>
          ) : users.length === 0 ? (
            <EmptyState
              icon={Shield}
              title={t("admin.noUsers")}
              description={t("admin.noUsersDesc")}
              action={
                <Button onClick={() => navigate("/settings/users/new")}>
                  {t("admin.addAdmin")}
                </Button>
              }
            />
          ) : (
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      {t("admin.name")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      {t("auth.email")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      {t("admin.phone")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      {t("app.status")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      {t("app.created")}
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                      {t("app.actions")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                        {user.first_name} {user.last_name}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                        {user.email}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                        {user.phone || "—"}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <Badge variant={user.is_active ? "green" : "red"}>
                          {user.is_active ? t("admin.active") : t("admin.inactive")}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                        {formatDate(user.created_at)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-right">
                        <button
                          onClick={() => handleToggleActive(user)}
                          disabled={toggling === user.id}
                          className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                            user.is_active
                              ? "text-red-700 hover:bg-red-50"
                              : "text-green-700 hover:bg-green-50"
                          } disabled:opacity-50`}
                          title={user.is_active ? t("admin.deactivate") : t("admin.activate")}
                        >
                          {user.is_active ? (
                            <>
                              <UserX className="h-3.5 w-3.5" />
                              {t("admin.deactivate")}
                            </>
                          ) : (
                            <>
                              <UserCheck className="h-3.5 w-3.5" />
                              {t("admin.activate")}
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
