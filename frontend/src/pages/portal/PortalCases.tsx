import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { EmptyState } from "../../components/ui/EmptyState";
import { portalApi } from "../../api/dashboard";
import { formatDate } from "../../lib/utils";
import type { BehaviorCase } from "../../types";
import { useLanguage } from "../../i18n/LanguageContext";

export function PortalCases() {
  const { t } = useLanguage();
  const [cases, setCases] = useState<BehaviorCase[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    portalApi
      .getCases()
      .then((r) => setCases(r.data))
      .finally(() => setLoading(false));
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
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{t("portal.behaviorCases")}</h1>
        <p className="mt-1 text-sm text-gray-500">
          {t("portal.casesSubtitle")}
        </p>
      </div>

      {cases.length === 0 ? (
        <EmptyState
          title={t("portal.noCasesTitle")}
          description={t("portal.noCases")}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cases.map((c) => (
            <Link key={c.id} to={`/portal/cases/${c.id}`}>
              <Card className="transition-shadow hover:shadow-md">
                <CardContent className="py-5">
                  <div className="flex items-start justify-between">
                    <h3 className="font-semibold text-gray-900">{c.title}</h3>
                    <Badge status={c.status} />
                  </div>
                  {c.dog_name && (
                    <p className="mt-1 text-sm text-gray-500">{c.dog_name}</p>
                  )}
                  <div className="mt-2 flex gap-2">
                    <Badge status={c.category} />
                    <Badge status={c.severity} />
                  </div>
                  <p className="mt-2 text-xs text-gray-400">
                    {formatDate(c.created_at)}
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
