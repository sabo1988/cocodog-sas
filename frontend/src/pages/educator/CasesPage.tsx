import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import { casesApi } from "../../api/cases";
import { Button } from "../../components/ui/Button";
import { Select } from "../../components/ui/Select";
import { Card, CardContent } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { Badge } from "../../components/ui/Badge";
import { formatDate } from "../../lib/utils";
import type { BehaviorCase } from "../../types";
import { useLanguage } from "../../i18n/LanguageContext";

export function CasesPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [cases, setCases] = useState<BehaviorCase[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("");

  const load = (s?: string, status?: string) => {
    setLoading(true);
    casesApi
      .list({ search: s || undefined, status: status || undefined })
      .then((r) => setCases(r.data.items))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t("cases.title")}</h1>
        <Button onClick={() => navigate("/cases/new")}>
          <Plus className="mr-2 h-4 w-4" /> {t("cases.newCase")}
        </Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder={t("cases.searchCases")}
            className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            value={search}
            onChange={(e) => { setSearch(e.target.value); load(e.target.value, filterStatus); }}
          />
        </div>
        <Select
          options={[
            { value: "", label: t("cases.allStatuses") },
            { value: "new", label: t("cases.new") },
            { value: "assessment", label: t("cases.assessment") },
            { value: "in_progress", label: t("cases.inProgress") },
            { value: "completed", label: t("cases.completed") },
          ]}
          value={filterStatus}
          onChange={(e) => { setFilterStatus(e.target.value); load(search, e.target.value); }}
        />
      </div>

      {loading ? (
        <div className="flex h-32 items-center justify-center">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary-200 border-t-primary-600" />
        </div>
      ) : cases.length === 0 ? (
        <EmptyState
          title={t("cases.noCases")}
          description={t("cases.noCasesDesc")}
          action={
            <Button onClick={() => navigate("/cases/new")}>{t("cases.newCase")}</Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cases.map((c) => (
            <Link key={c.id} to={`/cases/${c.id}`}>
              <Card className="transition-shadow hover:shadow-md">
                <CardContent className="py-5">
                  <div className="flex items-start justify-between">
                    <h3 className="font-semibold text-gray-900">{c.title}</h3>
                    <Badge status={c.status} />
                  </div>
                  {c.dog_name && <p className="mt-1 text-sm text-gray-500">{c.dog_name}</p>}
                  <div className="mt-2 flex gap-2">
                    <Badge status={c.category} />
                    <Badge status={c.severity} />
                  </div>
                  <p className="mt-2 text-xs text-gray-400">{formatDate(c.created_at)}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
