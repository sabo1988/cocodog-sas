import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import { dogsApi } from "../../api/dogs";
import { clientsApi } from "../../api/clients";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Textarea } from "../../components/ui/Textarea";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { dogSchema, type DogFormData } from "../../lib/validators";
import type { Dog, Client } from "../../types";
import { useLanguage } from "../../i18n/LanguageContext";

export function DogFormPage() {
  const { t } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState("");
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClient, setSelectedClient] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<DogFormData>({ resolver: zodResolver(dogSchema) });

  useEffect(() => {
    if (!isEdit) {
      clientsApi.list({ limit: 100 }).then((r) => setClients(r.data.items));
    }
  }, [isEdit]);

  useEffect(() => {
    if (!id) return;
    dogsApi
      .get(id)
      .then((r) => {
        const d: Dog = r.data;
        reset({
          name: d.name,
          breed: d.breed ?? "",
          date_of_birth: d.date_of_birth ?? "",
          weight_kg: d.weight_kg ?? ("" as unknown as undefined),
          sex: d.sex ?? "",
          is_neutered: d.is_neutered,
          medical_notes: d.medical_notes ?? "",
          behavior_notes: d.behavior_notes ?? "",
        });
      })
      .catch(() => setError(t("dogs.notFound")))
      .finally(() => setLoading(false));
  }, [id, reset]);

  const onSubmit = async (data: DogFormData) => {
    try {
      setError("");
      const payload = {
        ...data,
        weight_kg: data.weight_kg || undefined,
      };

      if (isEdit && id) {
        await dogsApi.update(id, payload);
        navigate(`/dogs/${id}`);
      } else {
        if (!selectedClient) {
          setError(t("dogs.selectOwner"));
          return;
        }
        const res = await dogsApi.create({ ...payload, client_id: selectedClient });
        navigate(`/dogs/${res.data.id}`);
      }
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })
        ?.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : t(isEdit ? "dogs.failedUpdate" : "dogs.failedCreate")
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
          onClick={() => navigate(isEdit ? `/dogs/${id}` : "/dogs")}
        >
          <ArrowLeft className="mr-1 h-4 w-4" /> {t("app.back")}
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">
          {isEdit ? t("dogs.editDog") : t("dogs.newDog")}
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
            {isEdit ? t("dogs.updateDogInfo") : t("dogs.dogInfo")}
          </h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {!isEdit && (
              <Select
                label={t("dogs.owner")}
                options={[
                  { value: "", label: t("dogs.selectClient") },
                  ...clients.map((c) => ({
                    value: c.id,
                    label: `${c.first_name} ${c.last_name}`,
                  })),
                ]}
                value={selectedClient}
                onChange={(e) => setSelectedClient(e.target.value)}
              />
            )}

            <Input
              id="name"
              label={t("dogs.name")}
              error={errors.name?.message}
              {...register("name")}
            />

            <Input
              id="breed"
              label={t("dogs.breed")}
              {...register("breed")}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                id="date_of_birth"
                label={t("dogs.dateOfBirth")}
                type="date"
                {...register("date_of_birth")}
              />
              <Input
                id="weight_kg"
                label={t("dogs.weightKg")}
                type="number"
                step="0.1"
                {...register("weight_kg")}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                label={t("dogs.sex")}
                options={[
                  { value: "", label: t("app.select") },
                  { value: "male", label: t("dogs.male") },
                  { value: "female", label: t("dogs.female") },
                ]}
                {...register("sex")}
              />
              <div className="flex items-end gap-2 pb-1">
                <input
                  type="checkbox"
                  id="is_neutered"
                  {...register("is_neutered")}
                  className="h-4 w-4 rounded"
                />
                <label htmlFor="is_neutered" className="text-sm text-gray-700">
                  {t("dogs.neutered")}
                </label>
              </div>
            </div>

            <Textarea
              id="medical_notes"
              label={t("dogs.medicalNotes")}
              {...register("medical_notes")}
            />

            <Textarea
              id="behavior_notes"
              label={t("dogs.behaviorNotes")}
              {...register("behavior_notes")}
            />

            <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate(isEdit ? `/dogs/${id}` : "/dogs")}
              >
                {t("app.cancel")}
              </Button>
              <Button type="submit" disabled={isSubmitting || (!isEdit && !selectedClient)}>
                {isSubmitting
                  ? isEdit ? t("app.saving") : t("app.creating")
                  : isEdit ? t("app.saveChanges") : t("dogs.createDog")}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
