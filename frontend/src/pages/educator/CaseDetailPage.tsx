import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Upload,
  FileText,
  Image as ImageIcon,
} from "lucide-react";
import { casesApi } from "../../api/cases";
import { filesApi } from "../../api/files";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { formatDate } from "../../lib/utils";
import { useLanguage } from "../../i18n/LanguageContext";
import type { BehaviorCase, FileRecord } from "../../types";

function isImage(contentType: string) {
  return contentType.startsWith("image/");
}

export function CaseDetailPage() {
  const { t } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [bc, setBc] = useState<BehaviorCase | null>(null);
  const [files, setFiles] = useState<FileRecord[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const load = () => {
    if (!id) return;
    casesApi.get(id).then((r) => setBc(r.data));
    filesApi.list("case", id).then((r) => setFiles(r.data.items));
  };

  useEffect(() => { load(); }, [id]);

  const handleDelete = async () => {
    if (!id || !confirm(t("cases.deleteConfirm"))) return;
    await casesApi.delete(id);
    navigate("/cases");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!id || !e.target.files?.[0]) return;
    await filesApi.upload("case", id, e.target.files[0]);
    load();
    e.target.value = "";
  };

  const handleFileDelete = async (fileId: string) => {
    if (!confirm(t("files.deleteConfirm"))) return;
    await filesApi.delete(fileId);
    load();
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
        <Button variant="ghost" size="sm" onClick={() => navigate("/cases")}>
          <ArrowLeft className="mr-1 h-4 w-4" /> {t("app.back")}
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">{bc.title}</h1>
          {bc.dog_name && (
            <p className="text-sm text-gray-500">{t("cases.dog")}: {bc.dog_name}</p>
          )}
        </div>
        <Button variant="secondary" size="sm" onClick={() => navigate(`/cases/${id}/edit`)}>
          <Pencil className="mr-1 h-4 w-4" /> {t("app.edit")}
        </Button>
        <Button variant="danger" size="sm" onClick={handleDelete}>
          <Trash2 className="mr-1 h-4 w-4" /> {t("app.delete")}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><h3 className="text-sm font-semibold">{t("cases.caseDetails")}</h3></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-gray-500">{`${t("app.status")}:`}</span>
              <Badge status={bc.status} />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-500">{`${t("cases.category")}:`}</span>
              <Badge status={bc.category} />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-500">{`${t("cases.severity")}:`}</span>
              <Badge status={bc.severity} />
            </div>
            <p>
              <span className="text-gray-500">{`${t("app.created")}:`}</span> {formatDate(bc.created_at)}
            </p>
            <p>
              <span className="text-gray-500">{`${t("cases.lastUpdated")}:`}</span> {formatDate(bc.updated_at)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><h3 className="text-sm font-semibold">{t("app.description")}</h3></CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm text-gray-600">
              {bc.description || t("cases.noDescription")}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">
              {t("files.clientUploads")} ({files.length})
            </h3>
            <Button size="sm" variant="ghost" onClick={() => fileInputRef.current?.click()}>
              <Upload className="mr-1 h-4 w-4" /> {t("files.upload")}
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={handleFileUpload}
            />
          </div>
        </CardHeader>
        <CardContent>
          {files.length === 0 ? (
            <p className="py-4 text-center text-sm text-gray-500">
              {t("files.clientUploadsEmpty")}
            </p>
          ) : (
            <div className="space-y-4">
              {images.length > 0 && (
                <div>
                  <p className="mb-2 flex items-center gap-1 text-xs font-medium text-gray-500">
                    <ImageIcon className="h-3.5 w-3.5" /> {t("files.photos")} ({images.length})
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
                  <p className="mb-2 flex items-center gap-1 text-xs font-medium text-gray-500">
                    <FileText className="h-3.5 w-3.5" /> {t("files.documents")} ({documents.length})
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
                            {(f.file_size / 1024).toFixed(1)} KB &middot; {formatDate(f.created_at)}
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
    </div>
  );
}
