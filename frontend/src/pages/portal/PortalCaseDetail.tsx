import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Upload,
  Camera,
  FileText,
  MessageSquare,
  Trash2,
  Image as ImageIcon,
} from "lucide-react";
import { portalApi } from "../../api/dashboard";
import { filesApi } from "../../api/files";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { Textarea } from "../../components/ui/Textarea";
import { formatDate, formatDateTime } from "../../lib/utils";
import type { BehaviorCase, FileRecord, Comment } from "../../types";
import { useLanguage } from "../../i18n/LanguageContext";

function isImage(contentType: string) {
  return contentType.startsWith("image/");
}

export function PortalCaseDetail() {
  const { t } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [bc, setBc] = useState<BehaviorCase | null>(null);
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const load = () => {
    if (!id) return;
    portalApi.getCase(id).then((r) => setBc(r.data));
    filesApi.list("case", id).then((r) => setFiles(r.data.items));
  };

  useEffect(() => { load(); }, [id]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!id || !e.target.files?.length) return;
    setUploading(true);
    setError("");
    try {
      for (const file of Array.from(e.target.files)) {
        await portalApi.uploadFile("case", id, file);
      }
      load();
    } catch {
      setError(t("portal.uploadFailed"));
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleAddComment = async () => {
    if (!id || !newComment.trim()) return;
    setSubmitting(true);
    try {
      await portalApi.addComment({
        entity_type: "case",
        entity_id: id,
        content: newComment,
      });
      setNewComment("");
      load();
    } finally {
      setSubmitting(false);
    }
  };

  if (!bc) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600" />
      </div>
    );
  }

  const images = files.filter((f) => isImage(f.content_type));
  const documents = files.filter((f) => !isImage(f.content_type));

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate("/portal/cases")}>
          <ArrowLeft className="mr-1 h-4 w-4" /> {t("app.back")}
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">{bc.title}</h1>
            <Badge status={bc.status} />
          </div>
          {bc.dog_name && <p className="text-sm text-gray-500">{bc.dog_name}</p>}
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">{t("files.photos")}</h3>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => photoInputRef.current?.click()}
                    disabled={uploading}
                  >
                    <Camera className="mr-1 h-4 w-4" />
                    {uploading ? t("files.uploading") : t("files.addPhoto")}
                  </Button>
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {images.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-200 py-8">
                  <ImageIcon className="h-10 w-10 text-gray-300" />
                  <p className="mt-2 text-sm text-gray-500">{t("portal.noPhotos")}</p>
                  <p className="text-xs text-gray-400">
                    {t("portal.noPhotosDesc")}
                  </p>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="mt-3"
                    onClick={() => photoInputRef.current?.click()}
                  >
                    <Camera className="mr-1 h-4 w-4" /> {t("portal.uploadPhoto")}
                  </Button>
                </div>
              ) : (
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
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">{t("files.documents")}</h3>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                >
                  <Upload className="mr-1 h-4 w-4" />
                  {uploading ? t("files.uploading") : t("files.addDocument")}
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.txt,.csv,.xls,.xlsx"
                  multiple
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </div>
            </CardHeader>
            <CardContent>
              {documents.length === 0 ? (
                <p className="text-sm text-gray-500">{t("files.noFiles")}</p>
              ) : (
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
                          {(f.file_size / 1024).toFixed(1)} KB &middot;{" "}
                          {formatDate(f.created_at)}
                        </p>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <h3 className="text-sm font-semibold">{t("portal.caseDetails")}</h3>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-gray-500">{t("app.status")}:</span>
                <Badge status={bc.status} />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-500">{t("cases.category")}:</span>
                <Badge status={bc.category} />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-500">{t("cases.severity")}:</span>
                <Badge status={bc.severity} />
              </div>
              <p>
                <span className="text-gray-500">{t("app.created")}:</span> {formatDate(bc.created_at)}
              </p>
              {bc.description && (
                <div className="border-t border-gray-100 pt-3">
                  <p className="text-gray-500">{t("app.description")}</p>
                  <p className="mt-1 whitespace-pre-wrap text-gray-700">
                    {bc.description}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h3 className="text-sm font-semibold">{t("portal.comments")}</h3>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                placeholder={t("portal.addNote")}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
              />
              <Button
                size="sm"
                onClick={handleAddComment}
                disabled={submitting || !newComment.trim()}
              >
                <MessageSquare className="mr-1 h-4 w-4" />
                {submitting ? t("portal.sending") : t("portal.addCommentBtn")}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
