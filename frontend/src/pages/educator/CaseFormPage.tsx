import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import { casesApi } from "../../api/cases";
import { dogsApi } from "../../api/dogs";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Textarea } from "../../components/ui/Textarea";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { caseSchema, type CaseFormData } from "../../lib/validators";
import type { BehaviorCase, Dog } from "../../types";
import { useLanguage } from "../../i18n/LanguageContext";

export function CaseFormPage() {
  const { t } = useLanguage();
  const CATEGORIES = [
    { value: "reactivity", label: t("cases.reactivity") },
    { value: "leash_pulling", label: t("cases.leashPulling") },
    { value: "separation_anxiety", label: t("cases.separationAnxiety") },
    { value: "aggression", label: t("cases.aggression") },
    { value: "fearfulness", label: t("cases.fearfulness") },
    { value: "other", label: t("cases.other") },
  ];

  const SEVERITIES = [
    { value: "low", label: t("cases.low") },
    { value: "medium", label: t("cases.medium") },
    { value: "high", label: t("cases.high") },
    { value: "critical", label: t("cases.critical") },
  ];

  const STATUSES = [
    { value: "new", label: t("cases.new") },
    { value: "assessment", label: t("cases.assessment") },
    { value: "in_progress", label: t("cases.inProgress") },
    { value: "completed", label: t("cases.completed") },
  ];

  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState("");
  const [dogs, setDogs] = useState<Dog[]>([]);
  const [selectedDog, setSelectedDog] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CaseFormData>({ resolver: zodResolver(caseSchema) });

  useEffect(() => {
    if (!isEdit) {
      dogsApi.list({ limit: 100 }).then((r) => setDogs(r.data.items));
    }
  }, [isEdit]);

  useEffect(() => {
    if (!id) return;
    casesApi
      .get(id)
      .then((r) => {
        const c: BehaviorCase = r.data;
        reset({
          title: c.title,
          description: c.description ?? "",
          category: c.category,
          severity: c.severity,
          status: c.status,
        });
      })
      .catch(() => setError(t("cases.notFound")))
      .finally(() => setLoading(false));
  }, [id, reset, t]);

  const onSubmit = async (data: CaseFormData) => {
    try {
      setError("");
      if (isEdit && id) {
        await casesApi.update(id, data);
        navigate(`/cases/${id}`);
      } else {
        if (!selectedDog) {
          setError(t("cases.selectDogError"));
          return;
        }
        const res = await casesApi.create({ ...data, dog_id: selectedDog });
        navigate(`/cases/${res.data.id}`);
      }
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })
        ?.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : isEdit
            ? t("cases.failedUpdate")
            : t("cases.failedCreate")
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
          onClick={() => navigate(isEdit ? `/cases/${id}` : "/cases")}
        >
          <ArrowLeft className="mr-1 h-4 w-4" /> {t("app.back")}
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">
          {isEdit ? t("cases.editCase") : t("cases.newCaseTitle")}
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
            {isEdit ? t("cases.updateCaseInfo") : t("cases.caseInfo")}
          </h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {!isEdit && (
              <Select
                label={t("cases.dog")}
                options={[
                  { value: "", label: t("cases.selectDog") },
                  ...dogs.map((d) => ({ value: d.id, label: d.name })),
                ]}
                value={selectedDog}
                onChange={(e) => setSelectedDog(e.target.value)}
              />
            )}

            <Input
              id="title"
              label={t("app.title")}
              error={errors.title?.message}
              {...register("title")}
            />

            <Textarea
              id="description"
              label={t("app.description")}
              {...register("description")}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                label={t("cases.category")}
                options={CATEGORIES}
                {...register("category")}
              />
              <Select
                label={t("cases.severity")}
                options={SEVERITIES}
                {...register("severity")}
              />
            </div>

            {isEdit && (
              <Select
                label={t("app.status")}
                options={STATUSES}
                {...register("status")}
              />
            )}

            <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate(isEdit ? `/cases/${id}` : "/cases")}
              >
                {t("app.cancel")}
              </Button>
              <Button type="submit" disabled={isSubmitting || (!isEdit && !selectedDog)}>
                {isSubmitting
                  ? isEdit ? t("app.saving") : t("app.creating")
                  : isEdit ? t("app.saveChanges") : t("cases.createCase")}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
