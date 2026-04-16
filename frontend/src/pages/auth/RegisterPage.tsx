import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, type RegisterFormData } from "../../lib/validators";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../i18n/LanguageContext";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";

export function RegisterPage() {
  const { register: registerUser } = useAuth();
  const { t } = useLanguage();
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      setError("");
      await registerUser({ ...data, role: "educator" });
    } catch {
      setError(t("auth.registrationFailed"));
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary-950 to-primary-700 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <div className="mb-8 flex flex-col items-center">
          <img src="/logo.png" alt={t("app.name")} className="h-24 w-24 object-contain" />
          <p className="mt-2 text-sm text-gray-500">{t("auth.createYourAccount")}</p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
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
            placeholder="you@example.com"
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
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? t("auth.creatingAccount") : t("auth.createAccount")}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          {t("auth.hasAccount")}{" "}
          <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-500">
            {t("auth.signInLink")}
          </Link>
        </p>
      </div>
    </div>
  );
}
