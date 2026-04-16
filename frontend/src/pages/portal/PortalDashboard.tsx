import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ClipboardList, Calendar, BookOpen } from "lucide-react";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { ProgressBar } from "../../components/ui/ProgressBar";
import { Badge } from "../../components/ui/Badge";
import { portalApi } from "../../api/dashboard";
import { formatDateTime } from "../../lib/utils";
import type { PortalDashboard as PortalDashboardType } from "../../types";
import { useLanguage } from "../../i18n/LanguageContext";

export function PortalDashboard() {
  const { t } = useLanguage();
  const [data, setData] = useState<PortalDashboardType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    portalApi
      .getDashboard()
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600" />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{t("portal.dashboard")}</h1>
        <p className="mt-1 text-sm text-gray-500">{t("portal.trackProgress")}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-4 py-5">
            <div className="rounded-lg bg-primary-50 p-3">
              <ClipboardList className="h-6 w-6 text-primary-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">{t("portal.activePlans")}</p>
              <p className="text-2xl font-bold text-gray-900">{data.active_plans_count}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 py-5">
            <div className="rounded-lg bg-accent-50 p-3">
              <BookOpen className="h-6 w-6 text-accent-700" />
            </div>
            <div>
              <p className="text-sm text-gray-500">{t("portal.pendingHomework")}</p>
              <p className="text-2xl font-bold text-gray-900">{data.pending_homework.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 py-5">
            <div className="rounded-lg bg-secondary-100 p-3">
              <Calendar className="h-6 w-6 text-secondary-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">{t("portal.upcomingSessions")}</p>
              <p className="text-2xl font-bold text-gray-900">{data.upcoming_sessions.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><h3 className="text-sm font-semibold">{t("portal.trainingPlans")}</h3></CardHeader>
          <CardContent>
            {data.plans.length === 0 ? (
              <p className="text-sm text-gray-500">{t("portal.noActivePlans")}</p>
            ) : (
              <div className="space-y-4">
                {data.plans.map((p) => (
                  <Link key={p.id} to={`/portal/plans/${p.id}`} className="block">
                    <div className="rounded-lg border border-gray-100 p-3 hover:bg-gray-50">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-900">{p.title}</span>
                        <Badge status={p.status} />
                      </div>
                      <ProgressBar value={p.progress_pct} className="mt-2" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader><h3 className="text-sm font-semibold">{t("portal.pendingHomework")}</h3></CardHeader>
            <CardContent>
              {data.pending_homework.length === 0 ? (
                <p className="text-sm text-gray-500">{t("portal.allCaughtUp")}</p>
              ) : (
                <div className="space-y-3">
                  {data.pending_homework.slice(0, 5).map((hw) => (
                    <div key={hw.step_id} className="rounded-lg border border-gray-100 p-3">
                      <p className="text-xs text-gray-400">{hw.plan_title}</p>
                      <p className="font-medium text-gray-900">{hw.step_title}</p>
                      <p className="mt-1 text-sm text-gray-600">{hw.homework}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><h3 className="text-sm font-semibold">{t("portal.upcomingSessions")}</h3></CardHeader>
            <CardContent>
              {data.upcoming_sessions.length === 0 ? (
                <p className="text-sm text-gray-500">{t("portal.noUpcoming")}</p>
              ) : (
                <div className="space-y-3">
                  {data.upcoming_sessions.map((s) => (
                    <div key={s.id} className="flex items-center justify-between rounded-lg border border-gray-100 p-3">
                      <div>
                        <p className="font-medium text-gray-900">{s.dog_name || t("portal.session")}</p>
                        <p className="text-sm text-gray-500">{formatDateTime(s.scheduled_at)}</p>
                      </div>
                      <Badge status={s.session_type} />
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
