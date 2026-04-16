import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import { clientsApi } from "../../api/clients";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Textarea } from "../../components/ui/Textarea";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import {
  clientSchema,
  clientEditSchema,
  type ClientFormData,
  type ClientEditFormData,
} from "../../lib/validators";
import { useLanguage } from "../../i18n/LanguageContext";
import type { Client } from "../../types";

type CombinedFormData = ClientEditFormData & {
  email?: string;
  password?: string;
};

export function ClientFormPage() {
  const { t } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CombinedFormData>({
    resolver: zodResolver(isEdit ? clientEditSchema : clientSchema),
  });

  useEffect(() => {
    if (!id) return;
    clientsApi
      .get(id)
      .then((r) => {
        const c: Client = r.data;
        reset({
          first_name: c.first_name ?? "",
          last_name: c.last_name ?? "",
          phone: c.phone ?? "",
          address: c.address ?? "",
          emergency_contact: c.emergency_contact ?? "",
          emergency_phone: c.emergency_phone ?? "",
          notes: c.notes ?? "",
        });
      })
      .catch(() => setError(t("clients.notFound")))
      .finally(() => setLoading(false));
  }, [id, reset, t]);

  const onSubmit = async (data: CombinedFormData) => {
    try {
      setError("");
      if (isEdit && id) {
        const { email: _e, password: _p, ...editData } = data;
        await clientsApi.update(id, editData);
        navigate(`/clients/${id}`);
      } else {
        const res = await clientsApi.create(data as ClientFormData);
        navigate(`/clients/${res.data.id}`);
      }
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })
        ?.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : isEdit
            ? t("clients.failedUpdate")
            : t("clients.failedCreate")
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
          onClick={() => navigate(isEdit ? `/clients/${id}` : "/clients")}
        >
          <ArrowLeft className="mr-1 h-4 w-4" /> {t("app.back")}
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">
          {isEdit ? t("clients.editClient") : t("clients.newClient")}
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
            {isEdit ? t("clients.updateClientInfo") : t("clients.clientInfo")}
          </h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                id="first_name"
                label={t("form.firstName")}
                error={errors.first_name?.message}
                {...register("first_name")}
              />
              <Input
                id="last_name"
                label={t("form.lastName")}
                error={errors.last_name?.message}
                {...register("last_name")}
              />
            </div>

            {!isEdit && (
              <>
                <Input
                  id="email"
                  label={t("auth.email")}
                  type="email"
                  placeholder="client@example.com"
                  error={errors.email?.message}
                  {...register("email")}
                />
                <Input
                  id="password"
                  label={t("auth.password")}
                  type="password"
                  placeholder={t("auth.passwordPlaceholder")}
                  error={errors.password?.message}
                  {...register("password")}
                />
              </>
            )}

            <Input
              id="phone"
              label={t("clients.phone")}
              type="tel"
              {...register("phone")}
            />

            <Input
              id="address"
              label={t("clients.address")}
              {...register("address")}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                id="emergency_contact"
                label={t("clients.emergencyContact")}
                {...register("emergency_contact")}
              />
              <Input
                id="emergency_phone"
                label={t("clients.emergencyPhone")}
                type="tel"
                {...register("emergency_phone")}
              />
            </div>

            <Textarea
              id="notes"
              label={t("clients.notes")}
              {...register("notes")}
            />

            <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate(isEdit ? `/clients/${id}` : "/clients")}
              >
                {t("app.cancel")}
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? isEdit ? t("app.saving") : t("app.creating")
                  : isEdit ? t("app.saveChanges") : t("clients.createClient")}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
