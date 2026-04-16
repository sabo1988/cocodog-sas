import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { clientsApi } from "../../api/clients";
import { dogsApi } from "../../api/dogs";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { formatDate } from "../../lib/utils";
import { useLanguage } from "../../i18n/LanguageContext";
import type { Client, Dog } from "../../types";

export function ClientDetailPage() {
  const { t } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [client, setClient] = useState<Client | null>(null);
  const [dogs, setDogs] = useState<Dog[]>([]);

  useEffect(() => {
    if (!id) return;
    clientsApi.get(id).then((r) => setClient(r.data));
    dogsApi.list({ client_id: id }).then((r) => setDogs(r.data.items));
  }, [id]);

  const handleDelete = async () => {
    if (!id || !confirm(t("clients.deleteConfirm"))) return;
    await clientsApi.delete(id);
    navigate("/clients");
  };

  if (!client) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate("/clients")}>
          <ArrowLeft className="mr-1 h-4 w-4" /> {t("app.back")}
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">
            {client.first_name} {client.last_name}
          </h1>
          <p className="text-sm text-gray-500">{client.email}</p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => navigate(`/clients/${id}/edit`)}>
          <Pencil className="mr-1 h-4 w-4" /> {t("app.edit")}
        </Button>
        <Button variant="danger" size="sm" onClick={handleDelete}>
          <Trash2 className="mr-1 h-4 w-4" /> {t("app.delete")}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><h3 className="text-sm font-semibold">{t("clients.contactInfo")}</h3></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p><span className="text-gray-500">{t("clients.phone")}:</span> {client.phone || "—"}</p>
            <p><span className="text-gray-500">{t("clients.address")}:</span> {client.address || "—"}</p>
            <p><span className="text-gray-500">{t("clients.emergency")}:</span> {client.emergency_contact || "—"} {client.emergency_phone ? `(${client.emergency_phone})` : ""}</p>
            <p><span className="text-gray-500">{t("clients.notes")}:</span> {client.notes || "—"}</p>
            <p><span className="text-gray-500">{t("clients.memberSince")}:</span> {formatDate(client.created_at)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="text-sm font-semibold">{t("nav.dogs")} ({dogs.length})</h3>
          </CardHeader>
          <CardContent>
            {dogs.length === 0 ? (
              <p className="text-sm text-gray-500">{t("clients.noDogs")}</p>
            ) : (
              <div className="space-y-3">
                {dogs.map((dog) => (
                  <div key={dog.id} className="flex items-center justify-between rounded-lg border border-gray-100 p-3">
                    <div>
                      <p className="font-medium text-gray-900">{dog.name}</p>
                      <p className="text-xs text-gray-500">{dog.breed || t("dogs.unknownBreed")} · {dog.sex || "—"}</p>
                    </div>
                    {dog.is_neutered && <Badge status="completed" className="text-xs">{t("dogs.neutered")}</Badge>}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
