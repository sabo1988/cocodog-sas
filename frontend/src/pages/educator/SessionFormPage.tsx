import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import { sessionsApi } from "../../api/sessions";
import { dogsApi } from "../../api/dogs";
import { plansApi } from "../../api/plans";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Textarea } from "../../components/ui/Textarea";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { sessionSchema, type SessionFormData } from "../../lib/validators";
import type { Session, Dog, TrainingPlan } from "../../types";
import { useLanguage } from "../../i18n/LanguageContext";

export function SessionFormPage() {
  const { t } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState("");
  const [dogs, setDogs] = useState<Dog[]>([]);
  const [plans, setPlans] = useState<TrainingPlan[]>([]);
  const [selectedDog, setSelectedDog] = useState("");
  const [selectedPlan, setSelectedPlan] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SessionFormData>({ resolver: zodResolver(sessionSchema) });

  useEffect(() => {
    if (!isEdit) {
      dogsApi.list({ limit: 100 }).then((r) => setDogs(r.data.items));
      plansApi.list({ limit: 100 }).then((r) => setPlans(r.data.items));
    }
  }, [isEdit]);

  useEffect(() => {
    if (!id) return;
    sessionsApi
      .get(id)
      .then((r) => {
        const s: Session = r.data;
        reset({
          session_type: s.session_type,
          scheduled_at: s.scheduled_at?.slice(0, 16) ?? "",
          duration_minutes: s.duration_minutes ?? ("" as unknown as undefined),
          notes: s.notes ?? "",
          observations: s.observations ?? "",
          homework_given: s.homework_given ?? "",
          next_session_date: s.next_session_date ?? "",
        });
      })
      .catch(() => setError(t("sessions.notFound")))
      .finally(() => setLoading(false));
  }, [id, reset, t]);

  const onSubmit = async (data: SessionFormData) => {
    try {
      setError("");
      const payload = {
        ...data,
        duration_minutes: data.duration_minutes || undefined,
      };

      if (isEdit && id) {
        await sessionsApi.update(id, payload);
        navigate(`/sessions/${id}`);
      } else {
        if (!selectedDog) {
          setError(t("sessions.selectDogError"));
          return;
        }
        const res = await sessionsApi.create({
          ...payload,
          dog_id: selectedDog,
          plan_id: selectedPlan || undefined,
        });
        navigate(`/sessions/${res.data.id}`);
      }
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })
        ?.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : isEdit
            ? t("sessions.failedUpdate")
            : t("sessions.failedCreate")
      );
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(isEdit ? `/sessions/${id}` : "/sessions")}
        >
          <ArrowLeft className="mr-1 h-4 w-4" /> {t("app.back")}
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">
          {isEdit ? t("sessions.editSession") : t("sessions.newSessionTitle")}
        </h1>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold text-gray-900">
            {isEdit ? t("sessions.updateSessionDetails") : t("sessions.sessionDetails")}
          </h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {!isEdit && (
              <>
                <Select
                  label={t("sessions.dog")}
                  options={[
                    { value: "", label: t("sessions.selectDog") },
                    ...dogs.map((d) => ({ value: d.id, label: d.name })),
                  ]}
                  value={selectedDog}
                  onChange={(e) => setSelectedDog(e.target.value)}
                />
                <Select
                  label={t("sessions.trainingPlan")}
                  options={[
                    { value: "", label: t("app.none") },
                    ...plans.map((p) => ({ value: p.id, label: p.title })),
                  ]}
                  value={selectedPlan}
                  onChange={(e) => setSelectedPlan(e.target.value)}
                />
              </>
            )}

            <Select
              label={t("sessions.sessionType")}
              options={[
                { value: "in_person", label: t("sessions.inPerson") },
                { value: "virtual", label: t("sessions.virtual") },
              ]}
              {...register("session_type")}
            />

            <Input
              id="scheduled_at"
              label={t("sessions.scheduledAt")}
              type="datetime-local"
              error={errors.scheduled_at?.message}
              {...register("scheduled_at")}
            />

            <Input
              id="duration_minutes"
              label={t("sessions.duration")}
              type="number"
              {...register("duration_minutes")}
            />

            <Textarea
              id="notes"
              label={t("sessions.notes")}
              {...register("notes")}
            />

            <Textarea
              id="observations"
              label={t("sessions.observations")}
              {...register("observations")}
            />

            <Textarea
              id="homework_given"
              label={t("sessions.homeworkGiven")}
              {...register("homework_given")}
            />

            <Input
              id="next_session_date"
              label={t("sessions.nextSessionDate")}
              type="date"
              {...register("next_session_date")}
            />

            <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate(isEdit ? `/sessions/${id}` : "/sessions")}
              >
                {t("app.cancel")}
              </Button>
              <Button type="submit" disabled={isSubmitting || (!isEdit && !selectedDog)}>
                {isSubmitting
                  ? isEdit ? t("app.saving") : t("app.creating")
                  : isEdit ? t("app.saveChanges") : t("sessions.createSession")}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
