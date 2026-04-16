import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import { sessionsApi } from "../../api/sessions";
import { Button } from "../../components/ui/Button";
import { Card, CardContent } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { Badge } from "../../components/ui/Badge";
import { formatDateTime } from "../../lib/utils";
import type { Session } from "../../types";
import { useLanguage } from "../../i18n/LanguageContext";

export function SessionsPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    sessionsApi
      .list()
      .then((r) => setSessions(r.data.items))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t("sessions.title")}</h1>
        <Button onClick={() => navigate("/sessions/new")}>
          <Plus className="mr-2 h-4 w-4" /> {t("sessions.newSession")}
        </Button>
      </div>

      {loading ? (
        <div className="flex h-32 items-center justify-center">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary-200 border-t-primary-600" />
        </div>
      ) : sessions.length === 0 ? (
        <EmptyState
          title={t("sessions.noSessions")}
          description={t("sessions.noSessionsDesc")}
          action={
            <Button onClick={() => navigate("/sessions/new")}>{t("sessions.newSession")}</Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {sessions.map((s) => (
            <Link key={s.id} to={`/sessions/${s.id}`}>
              <Card className="transition-shadow hover:shadow-md">
                <CardContent className="flex items-center justify-between py-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-gray-900">{s.dog_name || t("sessions.unknownDog")}</h3>
                      <Badge status={s.session_type} />
                    </div>
                    <p className="mt-1 text-sm text-gray-500">{formatDateTime(s.scheduled_at)}</p>
                    {s.plan_title && <p className="text-xs text-gray-400">{`${t("sessions.plan")}: ${s.plan_title}`}</p>}
                  </div>
                  {s.duration_minutes && (
                    <span className="text-sm text-gray-500">{s.duration_minutes} min</span>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
