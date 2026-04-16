import { useEffect, useState } from "react";
import { Card, CardContent } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { EmptyState } from "../../components/ui/EmptyState";
import { portalApi } from "../../api/dashboard";
import type { Dog } from "../../types";
import { useLanguage } from "../../i18n/LanguageContext";

export function PortalDogs() {
  const { t } = useLanguage();
  const [dogs, setDogs] = useState<Dog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    portalApi.getDogs().then((r) => setDogs(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">{t("portal.myDogs")}</h1>

      {dogs.length === 0 ? (
        <EmptyState title={t("portal.noDogsTitle")} description={t("portal.noDogsDesc")} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {dogs.map((d) => (
            <Card key={d.id}>
              <CardContent className="py-5">
                <h3 className="text-lg font-semibold text-gray-900">{d.name}</h3>
                <p className="mt-1 text-sm text-gray-500">{d.breed || t("dogs.unknownBreed")}</p>
                <div className="mt-3 space-y-1 text-sm text-gray-600">
                  {d.sex && <p>Sex: <span className="capitalize">{d.sex}</span></p>}
                  {d.weight_kg && <p>Weight: {d.weight_kg} kg</p>}
                  {d.date_of_birth && <p>Born: {new Date(d.date_of_birth).toLocaleDateString()}</p>}
                  <p>{d.is_neutered ? t("dogs.neutered") : t("dogs.notNeutered")}</p>
                </div>
                {(d.medical_notes || d.behavior_notes) && (
                  <div className="mt-3 space-y-1 border-t border-gray-100 pt-3 text-sm">
                    {d.medical_notes && <p className="text-gray-500">Medical: {d.medical_notes}</p>}
                    {d.behavior_notes && <p className="text-gray-500">Behavior: {d.behavior_notes}</p>}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
