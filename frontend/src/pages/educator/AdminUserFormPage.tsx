import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft } from "lucide-react";
import { adminApi } from "../../api/admin";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { useLanguage } from "../../i18n/LanguageContext";

type CreateUserForm = {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  phone?: string;
};

export function AdminUserFormPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  const createUserSchema = useMemo(
    () =>
      z.object({
        first_name: z.string().min(1, t("form.firstNameRequired")),
        last_name: z.string().min(1, t("form.lastNameRequired")),
        email: z.string().email(t("form.emailInvalid")),
        password: z.string().min(8, t("auth.passwordPlaceholder")),
        phone: z.string().optional(),
      }),
    [t],
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateUserForm>({ resolver: zodResolver(createUserSchema) });

  const onSubmit = async (data: CreateUserForm) => {
    try {
      setError("");
      await adminApi.createUser(data);
      navigate("/settings?tab=users");
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })
        ?.response?.data?.detail;
      setError(typeof detail === "string" ? detail : t("admin.failedCreate"));
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate("/settings?tab=users")}>
          <ArrowLeft className="mr-1 h-4 w-4" /> {t("app.back")}
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">{t("admin.newUser")}</h1>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold text-gray-900">
            {t("admin.accountDetails")}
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

            <Input
              id="email"
              label={t("auth.email")}
              type="email"
              placeholder="admin@example.com"
              error={errors.email?.message}
              {...register("email")}
            />

            <Input
              id="phone"
              label={t("form.phone")}
              type="tel"
              {...register("phone")}
            />

            <Input
              id="password"
              label={t("auth.password")}
              type="password"
              placeholder={t("auth.passwordPlaceholder")}
              error={errors.password?.message}
              {...register("password")}
            />

            <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate("/settings?tab=users")}
              >
                {t("app.cancel")}
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? t("admin.creating") : t("admin.createAdmin")}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
