import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { sessionsApi } from "../../api/sessions";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { formatDateTime, formatDate } from "../../lib/utils";
import { useLanguage } from "../../i18n/LanguageContext";
import type { Session } from "../../types";

export function SessionDetailPage() {
  const { t } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    if (!id) return;
    sessionsApi.get(id).then((r) => setSession(r.data));
  }, [id]);

  const handleDelete = async () => {
    if (!id || !confirm(t("sessions.deleteConfirm"))) return;
    await sessionsApi.delete(id);
    navigate("/sessions");
  };

  if (!session) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate("/sessions")}>
          <ArrowLeft className="mr-1 h-4 w-4" /> {t("app.back")}
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">
              {session.dog_name || t("sessions.session")}
            </h1>
            <Badge status={session.session_type} />
          </div>
          <p className="text-sm text-gray-500">
            {formatDateTime(session.scheduled_at)}
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => navigate(`/sessions/${id}/edit`)}>
          <Pencil className="mr-1 h-4 w-4" /> {t("app.edit")}
        </Button>
        <Button variant="danger" size="sm" onClick={handleDelete}>
          <Trash2 className="mr-1 h-4 w-4" /> {t("app.delete")}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><h3 className="text-sm font-semibold">{t("sessions.sessionInfo")}</h3></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p><span className="text-gray-500">{`${t("sessions.dog")}:`}</span> {session.dog_name || "—"}</p>
            <p><span className="text-gray-500">{`${t("sessions.plan")}:`}</span> {session.plan_title || "—"}</p>
            <p>
              <span className="text-gray-500">{`${t("sessions.sessionType")}:`}</span>{" "}
              <Badge status={session.session_type} />
            </p>
            <p><span className="text-gray-500">{`${t("sessions.scheduledAt")}:`}</span> {formatDateTime(session.scheduled_at)}</p>
            <p><span className="text-gray-500">{`${t("sessions.duration")}:`}</span> {session.duration_minutes ? `${session.duration_minutes} min` : "—"}</p>
            <p><span className="text-gray-500">{`${t("sessions.nextSessionDate")}:`}</span> {session.next_session_date ? formatDate(session.next_session_date) : "—"}</p>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader><h3 className="text-sm font-semibold">{t("sessions.notes")}</h3></CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-sm text-gray-600">
                {session.notes || t("sessions.noNotes")}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><h3 className="text-sm font-semibold">{t("sessions.observations")}</h3></CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-sm text-gray-600">
                {session.observations || t("sessions.noObservations")}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><h3 className="text-sm font-semibold">{t("sessions.homeworkGiven")}</h3></CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-sm text-gray-600">
                {session.homework_given || t("sessions.noHomeworkAssigned")}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
