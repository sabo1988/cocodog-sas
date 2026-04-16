import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { dogsApi } from "../../api/dogs";
import { clientsApi } from "../../api/clients";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { formatDate } from "../../lib/utils";
import type { Dog, Client } from "../../types";
import { useLanguage } from "../../i18n/LanguageContext";

export function DogDetailPage() {
  const { t } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [dog, setDog] = useState<Dog | null>(null);
  const [owner, setOwner] = useState<Client | null>(null);

  useEffect(() => {
    if (!id) return;
    dogsApi.get(id).then((r) => {
      setDog(r.data);
      clientsApi.get(r.data.client_id).then((cr) => setOwner(cr.data));
    });
  }, [id]);

  const handleDelete = async () => {
    if (!id || !confirm(t("dogs.deleteConfirm"))) return;
    await dogsApi.delete(id);
    navigate("/dogs");
  };

  if (!dog) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate("/dogs")}>
          <ArrowLeft className="mr-1 h-4 w-4" /> {t("app.back")}
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">{dog.name}</h1>
          <p className="text-sm text-gray-500">
            {dog.breed || t("dogs.unknownBreed")}
            {owner && (
              <> · {t("dogs.ownedBy")}{" "}
                <button
                  onClick={() => navigate(`/clients/${owner.id}`)}
                  className="text-primary-600 hover:underline"
                >
                  {owner.first_name} {owner.last_name}
                </button>
              </>
            )}
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => navigate(`/dogs/${id}/edit`)}>
          <Pencil className="mr-1 h-4 w-4" /> {t("app.edit")}
        </Button>
        <Button variant="danger" size="sm" onClick={handleDelete}>
          <Trash2 className="mr-1 h-4 w-4" /> {t("app.delete")}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><h3 className="text-sm font-semibold">{t("dogs.generalInfo")}</h3></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p><span className="text-gray-500">{`${t("dogs.breed")}:`}</span> {dog.breed || "—"}</p>
            <p><span className="text-gray-500">{`${t("dogs.dateOfBirth")}:`}</span> {dog.date_of_birth ? formatDate(dog.date_of_birth) : "—"}</p>
            <p><span className="text-gray-500">{`${t("dogs.weight")}:`}</span> {dog.weight_kg != null ? `${dog.weight_kg} kg` : "—"}</p>
            <p>
              <span className="text-gray-500">{`${t("dogs.sex")}:`}</span>{" "}
              {dog.sex ? <Badge status={dog.sex} /> : "—"}
            </p>
            <p>
              <span className="text-gray-500">{`${t("dogs.neutered")}:`}</span>{" "}
              {dog.is_neutered
                ? <Badge variant="green">{t("app.yes")}</Badge>
                : <Badge variant="gray">{t("app.no")}</Badge>}
            </p>
            <p><span className="text-gray-500">{`${t("app.added")}:`}</span> {formatDate(dog.created_at)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><h3 className="text-sm font-semibold">{t("dogs.notesSection")}</h3></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <p className="font-medium text-gray-700">{t("dogs.medicalNotes")}</p>
              <p className="mt-1 whitespace-pre-wrap text-gray-600">{dog.medical_notes || t("dogs.noMedicalNotes")}</p>
            </div>
            <div>
              <p className="font-medium text-gray-700">{t("dogs.behaviorNotes")}</p>
              <p className="mt-1 whitespace-pre-wrap text-gray-600">{dog.behavior_notes || t("dogs.noBehaviorNotes")}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
