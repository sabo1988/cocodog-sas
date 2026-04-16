import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { ProgressBar } from "../../components/ui/ProgressBar";
import { EmptyState } from "../../components/ui/EmptyState";
import { portalApi } from "../../api/dashboard";
import type { TrainingPlan } from "../../types";
import { useLanguage } from "../../i18n/LanguageContext";

export function PortalPlans() {
  const { t } = useLanguage();
  const [plans, setPlans] = useState<TrainingPlan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    portalApi.getPlans().then((r) => setPlans(r.data)).finally(() => setLoading(false));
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
      <h1 className="text-2xl font-bold text-gray-900">{t("portal.trainingPlans")}</h1>

      {plans.length === 0 ? (
        <EmptyState title={t("portal.noPlansTitle")} description={t("portal.noPlansDesc")} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {plans.map((p) => (
            <Link key={p.id} to={`/portal/plans/${p.id}`}>
              <Card className="transition-shadow hover:shadow-md">
                <CardContent className="py-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-900">{p.title}</h3>
                      {p.dog_name && <p className="mt-1 text-sm text-gray-500">{p.dog_name}</p>}
                    </div>
                    <Badge status={p.status} />
                  </div>
                  {p.objective && (
                    <p className="mt-2 text-sm text-gray-600 line-clamp-2">{p.objective}</p>
                  )}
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
