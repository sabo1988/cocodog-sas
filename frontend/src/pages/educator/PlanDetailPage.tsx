import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ArrowLeft,
  GripVertical,
  Pencil,
  Plus,
  Trash2,
  Upload,
  Video,
  Image as ImageIcon,
  FileText,
} from "lucide-react";
import { plansApi } from "../../api/plans";
import { stepsApi } from "../../api/steps";
import { filesApi } from "../../api/files";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Textarea } from "../../components/ui/Textarea";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { Modal } from "../../components/ui/Modal";
import { Badge } from "../../components/ui/Badge";
import { ProgressBar } from "../../components/ui/ProgressBar";
import { stepSchema, type StepFormData } from "../../lib/validators";
import { useLanguage } from "../../i18n/LanguageContext";
import type { TrainingPlan, TrainingStep, FileRecord } from "../../types";

function isVideo(contentType: string) {
  return contentType.startsWith("video/");
}

function isImage(contentType: string) {
  return contentType.startsWith("image/");
}

function SortableStep({
  step,
  onDelete,
  onStatusChange,
}: {
  step: TrainingStep;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: string) => void;
}) {
  const { t } = useLanguage();
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: step.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-4"
    >
      <button {...attributes} {...listeners} className="cursor-grab text-gray-400 hover:text-gray-600">
        <GripVertical className="h-5 w-5" />
      </button>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-gray-400">#{step.order}</span>
          <h4 className="font-medium text-gray-900">{step.title}</h4>
          <Badge status={step.status} />
        </div>
        {step.instructions && (
          <p className="mt-1 text-sm text-gray-500 line-clamp-2">{step.instructions}</p>
        )}
        <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-400">
          {step.duration_minutes && <span>{step.duration_minutes} min</span>}
          {step.repetitions && <span>{step.repetitions} reps</span>}
          {step.homework && <span>{t("plans.hasHomework")}</span>}
        </div>
      </div>
      <Select
        options={[
          { value: "pending", label: t("plans.pending") },
          { value: "in_progress", label: t("plans.inProgress") },
          { value: "completed", label: t("plans.completed") },
          { value: "skipped", label: t("plans.skipped") },
        ]}
        value={step.status}
        onChange={(e) => onStatusChange(step.id, e.target.value)}
        className="w-32"
      />
      <button onClick={() => onDelete(step.id)} className="text-gray-400 hover:text-red-600">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

export function PlanDetailPage() {
  const { t } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [plan, setPlan] = useState<TrainingPlan | null>(null);
  const [steps, setSteps] = useState<TrainingStep[]>([]);
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [showAddStep, setShowAddStep] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const load = () => {
    if (!id) return;
    plansApi.get(id).then((r) => setPlan(r.data));
    stepsApi.listByPlan(id).then((r) => setSteps(r.data));
    filesApi.list("plan", id).then((r) => setFiles(r.data.items));
  };

  useEffect(() => { load(); }, [id]);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm<StepFormData>({ resolver: zodResolver(stepSchema) });

  const onAddStep = async (data: StepFormData) => {
    if (!id) return;
    const payload = {
      ...data,
      plan_id: id,
      duration_minutes: data.duration_minutes || undefined,
      repetitions: data.repetitions || undefined,
    };
    await stepsApi.create(payload);
    setShowAddStep(false);
    reset();
    load();
  };

  const onDragEnd = async (event: DragEndEvent) => {
    if (!id) return;
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = steps.findIndex((s) => s.id === active.id);
    const newIndex = steps.findIndex((s) => s.id === over.id);
    const reordered = arrayMove(steps, oldIndex, newIndex);
    setSteps(reordered);
    await stepsApi.reorder(id, reordered.map((s) => s.id));
    load();
  };

  const handleDeleteStep = async (stepId: string) => {
    await stepsApi.delete(stepId);
    load();
  };

  const handleStatusChange = async (stepId: string, status: string) => {
    await stepsApi.update(stepId, { status });
    load();
  };

  const handleDeletePlan = async () => {
    if (!id || !confirm(t("plans.deleteConfirm"))) return;
    await plansApi.delete(id);
    navigate("/plans");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!id || !e.target.files?.length) return;
    setUploading(true);
    try {
      for (const file of Array.from(e.target.files)) {
        await filesApi.upload("plan", id, file, true);
      }
      load();
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleFileDelete = async (fileId: string) => {
    if (!confirm(t("plans.deleteFileConfirm"))) return;
    await filesApi.delete(fileId);
    load();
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

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate("/plans")}>
          <ArrowLeft className="mr-1 h-4 w-4" /> {t("app.back")}
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">{plan.title}</h1>
            <Badge status={plan.status} />
          </div>
          <p className="text-sm text-gray-500">
            {plan.dog_name} &middot; {plan.case_title}
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => navigate(`/plans/${id}/edit`)}>
          <Pencil className="mr-1 h-4 w-4" /> {t("app.edit")}
        </Button>
        <Button variant="danger" size="sm" onClick={handleDeletePlan}>
          <Trash2 className="mr-1 h-4 w-4" /> {t("plans.deletePlan")}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">{t("plans.progress")}</h3>
                <span className="text-sm font-medium text-gray-600">{plan.progress_pct}%</span>
              </div>
            </CardHeader>
            <CardContent>
              <ProgressBar value={plan.progress_pct} showLabel={false} />
            </CardContent>
          </Card>

          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">
              {t("plans.steps")} ({steps.length})
            </h3>
            <Button size="sm" onClick={() => setShowAddStep(true)}>
              <Plus className="mr-1 h-4 w-4" /> {t("plans.addStep")}
            </Button>
          </div>

          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={steps.map((s) => s.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-2">
                {steps.map((step) => (
                  <SortableStep
                    key={step.id}
                    step={step}
                    onDelete={handleDeleteStep}
                    onStatusChange={handleStatusChange}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>

          {steps.length === 0 && (
            <p className="py-8 text-center text-sm text-gray-400">
              {t("plans.noSteps")}
            </p>
          )}
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader><h3 className="text-sm font-semibold">{t("plans.details")}</h3></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <span className="text-gray-500">{t("plans.objective")}</span>
                <p className="text-gray-900">{plan.objective || "—"}</p>
              </div>
              <div>
                <span className="text-gray-500">{t("plans.methodology")}</span>
                <p className="text-gray-900">{plan.methodology || "—"}</p>
              </div>
              <div>
                <span className="text-gray-500">{t("plans.frequency")}</span>
                <p className="text-gray-900">{plan.frequency || "—"}</p>
              </div>
              <div>
                <span className="text-gray-500">{t("plans.successCriteria")}</span>
                <p className="text-gray-900">{plan.success_criteria || "—"}</p>
              </div>
              <div>
                <span className="text-gray-500">{t("plans.visibleToClient")}</span>
                <p className="text-gray-900">{plan.visible_to_client ? t("app.yes") : t("app.no")}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Tutorial Media Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold">{t("files.tutorialMedia")}</h3>
              <p className="text-xs text-gray-400">
                {t("files.tutorialMediaDesc")}
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              <Upload className="mr-1 h-4 w-4" />
              {uploading ? t("files.uploading") : t("files.uploadMedia")}
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*,image/*,.pdf,.doc,.docx"
              multiple
              className="hidden"
              onChange={handleFileUpload}
            />
          </div>
        </CardHeader>
        <CardContent>
          {files.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-200 py-10">
              <Video className="h-10 w-10 text-gray-300" />
              <p className="mt-2 text-sm text-gray-500">{t("files.noTutorialMedia")}</p>
              <p className="text-xs text-gray-400">
                {t("files.noTutorialMediaDesc")}
              </p>
              <Button
                size="sm"
                variant="secondary"
                className="mt-3"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="mr-1 h-4 w-4" /> {t("files.upload")}
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              {videos.length > 0 && (
                <div>
                  <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    <Video className="h-4 w-4" /> {t("files.videos")} ({videos.length})
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {videos.map((f) => (
                      <div key={f.id} className="group rounded-lg border border-gray-200 overflow-hidden">
                        <video
                          controls
                          preload="metadata"
                          className="w-full aspect-video bg-black"
                        >
                          <source
                            src={filesApi.downloadUrl(f.stored_path)}
                            type={f.content_type}
                          />
                        </video>
                        <div className="flex items-center justify-between p-3">
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-gray-900">
                              {f.original_filename}
                            </p>
                            <p className="text-xs text-gray-400">
                              {(f.file_size / (1024 * 1024)).toFixed(1)} MB
                            </p>
                          </div>
                          <button
                            onClick={() => handleFileDelete(f.id)}
                            className="ml-2 text-gray-400 hover:text-red-600"
                            title={t("app.delete")}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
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
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
                    {images.map((f) => (
                      <div key={f.id} className="group relative overflow-hidden rounded-lg border border-gray-200">
                        <a
                          href={filesApi.downloadUrl(f.stored_path)}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <img
                            src={filesApi.downloadUrl(f.stored_path)}
                            alt={f.original_filename}
                            className="aspect-square w-full object-cover transition-transform group-hover:scale-105"
                          />
                        </a>
                        <button
                          onClick={() => handleFileDelete(f.id)}
                          className="absolute right-1 top-1 rounded-full bg-black/50 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100"
                          title={t("app.delete")}
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-1.5">
                          <p className="truncate text-xs text-white">{f.original_filename}</p>
                        </div>
                      </div>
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
                      <div key={f.id} className="flex items-center gap-3 rounded-lg border border-gray-100 p-3">
                        <FileText className="h-5 w-5 flex-shrink-0 text-gray-400" />
                        <a
                          href={filesApi.downloadUrl(f.stored_path)}
                          className="min-w-0 flex-1 hover:underline"
                        >
                          <p className="truncate text-sm font-medium text-gray-900">
                            {f.original_filename}
                          </p>
                          <p className="text-xs text-gray-400">
                            {(f.file_size / 1024).toFixed(1)} KB
                          </p>
                        </a>
                        <button
                          onClick={() => handleFileDelete(f.id)}
                          className="text-gray-400 hover:text-red-600"
                          title={t("app.delete")}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Modal open={showAddStep} onClose={() => { setShowAddStep(false); reset(); }} title={t("plans.addStepTitle")}>
        <form onSubmit={handleSubmit(onAddStep)} className="space-y-4">
          <Input label={t("app.title")} error={errors.title?.message} {...register("title")} />
          <Textarea label={t("plans.stepInstructions")} {...register("instructions")} />
          <Textarea label={t("plans.stepHomework")} {...register("homework")} />
          <div className="grid grid-cols-2 gap-4">
            <Input label={t("plans.stepDuration")} type="number" {...register("duration_minutes")} />
            <Input label={t("plans.stepRepetitions")} type="number" {...register("repetitions")} />
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="step_visible" {...register("visible_to_client")} className="h-4 w-4 rounded" defaultChecked />
            <label htmlFor="step_visible" className="text-sm text-gray-700">{t("plans.visibleToClient")}</label>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={() => { setShowAddStep(false); reset(); }}>{t("app.cancel")}</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? t("plans.addingStep") : t("plans.addStep")}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
