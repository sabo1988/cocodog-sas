import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import { dogsApi } from "../../api/dogs";
import { Button } from "../../components/ui/Button";
import { Card, CardContent } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { Badge } from "../../components/ui/Badge";
import type { Dog } from "../../types";
import { useLanguage } from "../../i18n/LanguageContext";

export function DogsPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [dogs, setDogs] = useState<Dog[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const load = (s?: string) => {
    setLoading(true);
    dogsApi
      .list({ search: s || undefined })
      .then((r) => setDogs(r.data.items))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t("dogs.title")}</h1>
        <Button onClick={() => navigate("/dogs/new")}>
          <Plus className="mr-2 h-4 w-4" /> {t("dogs.addDog")}
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder={t("dogs.searchDogs")}
          className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          value={search}
          onChange={(e) => { setSearch(e.target.value); load(e.target.value); }}
        />
      </div>

      {loading ? (
        <div className="flex h-32 items-center justify-center">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary-200 border-t-primary-600" />
        </div>
      ) : dogs.length === 0 ? (
        <EmptyState
          title={t("dogs.noDogs")}
          description={t("dogs.noDogsDesc")}
          action={
            <Button onClick={() => navigate("/dogs/new")}>{t("dogs.addDog")}</Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {dogs.map((d) => (
            <Link key={d.id} to={`/dogs/${d.id}`}>
              <Card className="transition-shadow hover:shadow-md">
                <CardContent className="py-5">
                  <h3 className="font-semibold text-gray-900">{d.name}</h3>
                  <p className="mt-1 text-sm text-gray-500">{d.breed || t("dogs.unknownBreed")}</p>
                  <div className="mt-2 flex gap-2">
                    {d.sex && <Badge status={d.sex} />}
                    {d.is_neutered && <Badge variant="green" className="text-xs">{t("dogs.neutered")}</Badge>}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
