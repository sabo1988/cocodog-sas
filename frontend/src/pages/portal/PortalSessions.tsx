import { useEffect, useState } from "react";
import { Card, CardContent } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { EmptyState } from "../../components/ui/EmptyState";
import { portalApi } from "../../api/dashboard";
import { formatDateTime, formatDate } from "../../lib/utils";
import type { Session } from "../../types";
import { useLanguage } from "../../i18n/LanguageContext";

export function PortalSessions() {
  const { t } = useLanguage();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    portalApi.getSessions().then((r) => setSessions(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">{t("portal.sessionHistory")}</h1>

      {sessions.length === 0 ? (
        <EmptyState title={t("portal.noSessionsTitle")} description={t("portal.noSessionsRecorded")} />
      ) : (
        <div className="space-y-3">
          {sessions.map((s) => (
            <Card key={s.id}>
              <CardContent className="py-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-gray-900">{s.dog_name || t("portal.session")}</h3>
                      <Badge status={s.session_type} />
                    </div>
                    <p className="mt-1 text-sm text-gray-500">{formatDateTime(s.scheduled_at)}</p>
                    {s.plan_title && <p className="text-xs text-gray-400">{t("sessions.plan")}: {s.plan_title}</p>}
                  </div>
                  {s.duration_minutes && (
                    <span className="text-sm text-gray-500">{s.duration_minutes} {t("portal.min")}</span>
                  )}
                </div>
                {(s.notes || s.observations || s.homework_given) && (
                  <div className="mt-3 space-y-2 border-t border-gray-100 pt-3 text-sm">
                    {s.notes && <div><span className="font-medium text-gray-700">{t("sessions.notes")}:</span> <span className="text-gray-600">{s.notes}</span></div>}
                    {s.observations && <div><span className="font-medium text-gray-700">{t("sessions.observations")}:</span> <span className="text-gray-600">{s.observations}</span></div>}
                    {s.homework_given && (
                      <div className="rounded-lg bg-amber-50 p-3">
                        <span className="font-medium text-amber-800">{t("plans.stepHomework")}:</span>
                        <p className="text-amber-700">{s.homework_given}</p>
                      </div>
                    )}
                  </div>
                )}
                {s.next_session_date && (
                  <p className="mt-2 text-xs text-gray-400">
                    {t("portal.nextSession")} {formatDate(s.next_session_date)}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
