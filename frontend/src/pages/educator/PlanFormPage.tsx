import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import { plansApi } from "../../api/plans";
import { casesApi } from "../../api/cases";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Textarea } from "../../components/ui/Textarea";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { planSchema, type PlanFormData } from "../../lib/validators";
import type { TrainingPlan, BehaviorCase } from "../../types";
import { useLanguage } from "../../i18n/LanguageContext";

export function PlanFormPage() {
  const { t } = useLanguage();
  const STATUSES = [
    { value: "draft", label: t("plans.draft") },
    { value: "active", label: t("plans.active") },
    { value: "paused", label: t("plans.paused") },
    { value: "completed", label: t("plans.completed") },
  ];

  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState("");
  const [cases, setCases] = useState<BehaviorCase[]>([]);
  const [selectedCase, setSelectedCase] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PlanFormData>({ resolver: zodResolver(planSchema) });

  useEffect(() => {
    if (!isEdit) {
      casesApi.list({ limit: 100 }).then((r) => setCases(r.data.items));
    }
  }, [isEdit]);

  useEffect(() => {
    if (!id) return;
    plansApi
      .get(id)
      .then((r) => {
        const p: TrainingPlan = r.data;
        reset({
          title: p.title,
          objective: p.objective ?? "",
          methodology: p.methodology ?? "",
          frequency: p.frequency ?? "",
          success_criteria: p.success_criteria ?? "",
          status: p.status,
          visible_to_client: p.visible_to_client,
        });
      })
      .catch(() => setError(t("plans.notFound")))
      .finally(() => setLoading(false));
  }, [id, reset, t]);

  const onSubmit = async (data: PlanFormData) => {
    try {
      setError("");
      if (isEdit && id) {
        await plansApi.update(id, data);
        navigate(`/plans/${id}`);
      } else {
        if (!selectedCase) {
          setError(t("plans.selectCaseError"));
          return;
        }
        const res = await plansApi.create({ ...data, case_id: selectedCase });
        navigate(`/plans/${res.data.id}`);
      }
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })
        ?.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : isEdit
            ? t("plans.failedUpdate")
            : t("plans.failedCreate")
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
          onClick={() => navigate(isEdit ? `/plans/${id}` : "/plans")}
        >
          <ArrowLeft className="mr-1 h-4 w-4" /> {t("app.back")}
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">
          {isEdit ? t("plans.editPlan") : t("plans.newPlanTitle")}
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
            {isEdit ? t("plans.updatePlanDetails") : t("plans.planDetails")}
          </h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {!isEdit && (
              <Select
                label={t("plans.behaviorCase")}
                options={[
                  { value: "", label: t("plans.selectCase") },
                  ...cases.map((c) => ({
                    value: c.id,
                    label: `${c.title} (${c.dog_name || "Unknown"})`,
                  })),
                ]}
                value={selectedCase}
                onChange={(e) => setSelectedCase(e.target.value)}
              />
            )}

            <Input
              id="title"
              label={t("app.title")}
              error={errors.title?.message}
              {...register("title")}
            />

            <Textarea
              id="objective"
              label={t("plans.objective")}
              {...register("objective")}
            />

            <Textarea
              id="methodology"
              label={t("plans.methodology")}
              {...register("methodology")}
            />

            <Input
              id="frequency"
              label={t("plans.frequency")}
              placeholder="e.g. 3x per week"
              {...register("frequency")}
            />

            <Textarea
              id="success_criteria"
              label={t("plans.successCriteria")}
              {...register("success_criteria")}
            />

            {isEdit && (
              <Select
                label={t("app.status")}
                options={STATUSES}
                {...register("status")}
              />
            )}

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="visible_to_client"
                {...register("visible_to_client")}
                className="h-4 w-4 rounded"
              />
              <label htmlFor="visible_to_client" className="text-sm text-gray-700">
                {t("plans.visibleToClient")}
              </label>
            </div>

            <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate(isEdit ? `/plans/${id}` : "/plans")}
              >
                {t("app.cancel")}
              </Button>
              <Button type="submit" disabled={isSubmitting || (!isEdit && !selectedCase)}>
                {isSubmitting
                  ? isEdit ? t("app.saving") : t("app.creating")
                  : isEdit ? t("app.saveChanges") : t("plans.createPlan")}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
