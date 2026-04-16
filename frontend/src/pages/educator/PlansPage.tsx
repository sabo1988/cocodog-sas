import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import { plansApi } from "../../api/plans";
import { Button } from "../../components/ui/Button";
import { Card, CardContent } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { Badge } from "../../components/ui/Badge";
import { ProgressBar } from "../../components/ui/ProgressBar";
import type { TrainingPlan } from "../../types";
import { useLanguage } from "../../i18n/LanguageContext";

export function PlansPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [plans, setPlans] = useState<TrainingPlan[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const load = (s?: string) => {
    setLoading(true);
    plansApi
      .list({ search: s || undefined })
      .then((r) => setPlans(r.data.items))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t("plans.title")}</h1>
        <Button onClick={() => navigate("/plans/new")}>
          <Plus className="mr-2 h-4 w-4" /> {t("plans.newPlan")}
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder={t("plans.searchPlans")}
          className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          value={search}
          onChange={(e) => { setSearch(e.target.value); load(e.target.value); }}
        />
      </div>

      {loading ? (
        <div className="flex h-32 items-center justify-center">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary-200 border-t-primary-600" />
        </div>
      ) : plans.length === 0 ? (
        <EmptyState
          title={t("plans.noPlans")}
          description={t("plans.noPlansDesc")}
          action={
            <Button onClick={() => navigate("/plans/new")}>{t("plans.newPlan")}</Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((p) => (
            <Link key={p.id} to={`/plans/${p.id}`}>
              <Card className="transition-shadow hover:shadow-md">
                <CardContent className="py-5">
                  <div className="flex items-start justify-between">
                    <h3 className="font-semibold text-gray-900">{p.title}</h3>
                    <Badge status={p.status} />
                  </div>
                  {p.dog_name && <p className="mt-1 text-sm text-gray-500">{p.dog_name}</p>}
                  {p.case_title && <p className="text-xs text-gray-400">{p.case_title}</p>}
                  <ProgressBar value={p.progress_pct} className="mt-3" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
