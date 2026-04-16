import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import { clientsApi } from "../../api/clients";
import { Button } from "../../components/ui/Button";
import { Card, CardContent } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { formatDate } from "../../lib/utils";
import { useLanguage } from "../../i18n/LanguageContext";
import type { Client } from "../../types";

export function ClientsPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [clients, setClients] = useState<Client[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const load = (s?: string) => {
    setLoading(true);
    clientsApi
      .list({ search: s || undefined })
      .then((r) => {
        setClients(r.data.items);
        setTotal(r.data.total);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t("clients.title")}</h1>
          <p className="mt-1 text-sm text-gray-500">{total} {t("clients.totalClients")}</p>
        </div>
        <Button onClick={() => navigate("/clients/new")}>
          <Plus className="mr-2 h-4 w-4" /> {t("clients.addClient")}
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder={t("clients.searchClients")}
          className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          value={search}
          onChange={(e) => { setSearch(e.target.value); load(e.target.value); }}
        />
      </div>

      {loading ? (
        <div className="flex h-32 items-center justify-center">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary-200 border-t-primary-600" />
        </div>
      ) : clients.length === 0 ? (
        <EmptyState
          title={t("clients.noClients")}
          description={t("clients.noClientsDesc")}
          action={
            <Button onClick={() => navigate("/clients/new")}>{t("clients.addClient")}</Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {clients.map((c) => (
            <Link key={c.id} to={`/clients/${c.id}`}>
              <Card className="transition-shadow hover:shadow-md">
                <CardContent className="py-5">
                  <h3 className="font-semibold text-gray-900">
                    {c.first_name} {c.last_name}
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">{c.email}</p>
                  {c.phone && <p className="text-sm text-gray-500">{c.phone}</p>}
                  <p className="mt-2 text-xs text-gray-400">
                    {t("app.added")} {formatDate(c.created_at)}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
