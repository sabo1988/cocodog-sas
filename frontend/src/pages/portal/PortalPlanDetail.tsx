import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle,
  Circle,
  MessageSquare,
  Video,
  Image as ImageIcon,
  FileText,
} from "lucide-react";
import { portalApi } from "../../api/dashboard";
import { filesApi } from "../../api/files";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { ProgressBar } from "../../components/ui/ProgressBar";
import { Textarea } from "../../components/ui/Textarea";
import { formatDateTime } from "../../lib/utils";
import type { TrainingPlan, TrainingStep, FileRecord } from "../../types";
import { useLanguage } from "../../i18n/LanguageContext";

function isVideo(contentType: string) {
  return contentType.startsWith("video/");
}

function isImage(contentType: string) {
  return contentType.startsWith("image/");
}

export function PortalPlanDetail() {
  const { t } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [plans, setPlans] = useState<TrainingPlan[]>([]);
  const [steps, setSteps] = useState<TrainingStep[]>([]);
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const plan = plans.find((p) => p.id === id);

  const load = () => {
    if (!id) return;
    portalApi.getPlans().then((r) => setPlans(r.data));
    portalApi.getPlanSteps(id).then((r) => setSteps(r.data));
    filesApi.list("plan", id).then((r) => setFiles(r.data.items));
  };

  useEffect(() => { load(); }, [id]);

  const handleComplete = async (stepId: string) => {
    await portalApi.completeStep(stepId);
    load();
  };

  const handleAddComment = async () => {
    if (!id || !newComment.trim()) return;
    setSubmitting(true);
    await portalApi.addComment({ entity_type: "plan", entity_id: id, content: newComment });
    setNewComment("");
    setSubmitting(false);
  };

  if (!plan) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600" />
      </div>
    );
  }

  const videos = files.filter((f) => isVideo(f.content_type));
  const images = files.filter((f) => isImage(f.content_type));
  const documents = files.filter((f) => !isVideo(f.content_type) && !isImage(f.content_type));
  const hasMedia = files.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate("/portal/plans")}>
          <ArrowLeft className="mr-1 h-4 w-4" /> {t("app.back")}
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">{plan.title}</h1>
            <Badge status={plan.status} />
          </div>
          {plan.dog_name && <p className="text-sm text-gray-500">{plan.dog_name}</p>}
        </div>
      </div>

      <Card>
        <CardContent className="py-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">{t("portal.overallProgress")}</span>
            <span className="text-sm font-bold text-gray-900">{plan.progress_pct}%</span>
          </div>
          <ProgressBar value={plan.progress_pct} showLabel={false} />
        </CardContent>
      </Card>

      {/* Tutorial Media Section */}
      {hasMedia && (
        <Card>
          <CardHeader>
            <h3 className="text-sm font-semibold">{t("portal.tutorialMaterials")}</h3>
            <p className="text-xs text-gray-400">
              {t("portal.tutorialSubtitle")}
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            {videos.length > 0 && (
              <div>
                <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  <Video className="h-4 w-4" /> {t("files.videos")} ({videos.length})
                </p>
                <div className="space-y-4">
                  {videos.map((f) => (
                    <div key={f.id} className="rounded-lg border border-gray-200 overflow-hidden">
                      <video
                        controls
                        preload="metadata"
                        className="w-full aspect-video bg-black"
                      >
                        <source
                          src={filesApi.downloadUrl(f.stored_path)}
                          type={f.content_type}
                        />
                        {t("portal.videoNotSupported")}
                      </video>
                      <div className="p-3 bg-gray-50">
                        <p className="text-sm font-medium text-gray-900">
                          {f.original_filename}
                        </p>
                        <p className="text-xs text-gray-400">
                          {(f.file_size / (1024 * 1024)).toFixed(1)} MB
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {images.length > 0 && (
              <div>
                <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  <ImageIcon className="h-4 w-4" /> {t("files.images")} ({images.length})
                </p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {images.map((f) => (
                    <a
                      key={f.id}
                      href={filesApi.downloadUrl(f.stored_path)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group relative overflow-hidden rounded-lg border border-gray-200"
                    >
                      <img
                        src={filesApi.downloadUrl(f.stored_path)}
                        alt={f.original_filename}
                        className="aspect-square w-full object-cover transition-transform group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                        <p className="truncate text-xs text-white">{f.original_filename}</p>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {documents.length > 0 && (
              <div>
                <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  <FileText className="h-4 w-4" /> {t("files.documents")} ({documents.length})
                </p>
                <div className="space-y-2">
                  {documents.map((f) => (
                    <a
                      key={f.id}
                      href={filesApi.downloadUrl(f.stored_path)}
                      className="flex items-center gap-3 rounded-lg border border-gray-100 p-3 hover:bg-gray-50"
                    >
                      <FileText className="h-5 w-5 flex-shrink-0 text-gray-400" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-gray-900">
                          {f.original_filename}
                        </p>
                        <p className="text-xs text-gray-400">
                          {(f.file_size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">{t("portal.trainingSteps")}</h3>
          <div className="space-y-2">
            {steps.map((step) => (
              <Card key={step.id}>
                <CardContent className="flex items-start gap-4 py-4">
                  <button
                    onClick={() => step.status !== "completed" && handleComplete(step.id)}
                    className="mt-0.5 flex-shrink-0"
                    disabled={step.status === "completed"}
                  >
                    {step.status === "completed" ? (
                      <CheckCircle className="h-6 w-6 text-green-500" />
                    ) : (
                      <Circle className="h-6 w-6 text-gray-300 hover:text-green-400" />
                    )}
                  </button>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className={`font-medium ${step.status === "completed" ? "text-gray-400 line-through" : "text-gray-900"}`}>
                        {step.title}
                      </h4>
                      <Badge status={step.status} />
                    </div>
                    {step.instructions && (
                      <p className="mt-1 text-sm text-gray-600">{step.instructions}</p>
                    )}
                    {step.homework && (
                      <div className="mt-2 rounded-lg bg-amber-50 p-3">
                        <p className="text-xs font-medium text-amber-800">{t("plans.stepHomework")}</p>
                        <p className="mt-1 text-sm text-amber-700">{step.homework}</p>
                      </div>
                    )}
                    <div className="mt-2 flex gap-3 text-xs text-gray-400">
                      {step.duration_minutes && <span>{step.duration_minutes} {t("portal.min")}</span>}
                      {step.repetitions && <span>{step.repetitions} {t("portal.reps")}</span>}
                      {step.completed_at && <span>{t("portal.completed")} {formatDateTime(step.completed_at)}</span>}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            {steps.length === 0 && (
              <p className="py-8 text-center text-sm text-gray-400">{t("portal.noSteps")}</p>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader><h3 className="text-sm font-semibold">{t("portal.planDetails")}</h3></CardHeader>
            <CardContent className="space-y-3 text-sm">
              {plan.objective && <div><span className="text-gray-500">{t("plans.objective")}:</span><p className="text-gray-900">{plan.objective}</p></div>}
              {plan.methodology && <div><span className="text-gray-500">{t("plans.methodology")}:</span><p className="text-gray-900">{plan.methodology}</p></div>}
              {plan.frequency && <div><span className="text-gray-500">{t("plans.frequency")}:</span><p className="text-gray-900">{plan.frequency}</p></div>}
              {plan.success_criteria && <div><span className="text-gray-500">{t("plans.successCriteria")}:</span><p className="text-gray-900">{plan.success_criteria}</p></div>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><h3 className="text-sm font-semibold">{t("portal.comments")}</h3></CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Textarea
                  placeholder={t("portal.addComment")}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                />
                <Button size="sm" onClick={handleAddComment} disabled={submitting || !newComment.trim()}>
                  <MessageSquare className="mr-1 h-4 w-4" />
                  {submitting ? t("portal.sending") : t("portal.commentBtn")}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
