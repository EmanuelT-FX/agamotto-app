"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import {
  postUploadVideo,
  getUploadJobStatus,
  getSites,
  getCameras,
  type SitePoint,
  type CameraPoint,
} from "@/lib/api";
import { toast } from "sonner";
import { Upload, Loader2, CheckCircle2, XCircle, Film, BarChart3 } from "lucide-react";

const EXT = [".mp4", ".avi", ".mov", ".mkv", ".webm"];
const MAX_MB = 500;
const STORAGE_KEY = "agamotto_upload_job";
const ESTIMATED_PROCESSING_SEC = 120; // Para simular progreso (1–3 min típico)

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [status, setStatus] = useState<"processing" | "done" | "error" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [siteId, setSiteId] = useState<string>("");
  const [cameraId, setCameraId] = useState<string>("");
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { data: sites = [] } = useQuery({
    queryKey: ["sites"],
    queryFn: getSites,
  });
  const { data: cameras = [] } = useQuery({
    queryKey: ["cameras", siteId],
    queryFn: () => getCameras(siteId || undefined),
  });

  useEffect(() => {
    if (!siteId) setCameraId("");
  }, [siteId]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    setFile(f ?? null);
    setJobId(null);
    setStatus(null);
    setError(null);
    setProgress(0);
    if (typeof sessionStorage !== "undefined") sessionStorage.removeItem(STORAGE_KEY);
  };

  const pollJob = useCallback(async (id: string) => {
    try {
      const s = await getUploadJobStatus(id);
      setStatus(s.status);
      if (s.status === "done" || s.status === "error") {
        if (pollRef.current) {
          clearInterval(pollRef.current);
          pollRef.current = null;
        }
        if (progressRef.current) {
          clearInterval(progressRef.current);
          progressRef.current = null;
        }
        setProgress(100);
        if (s.status === "done") toast.success("Video processed successfully");
        if (s.error) setError(s.error);
        if (typeof sessionStorage !== "undefined") sessionStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      const msg = "Job not found or expired. Processing may have failed (memory, crash). Try a shorter video.";
      setStatus("error");
      setError(msg);
      setProgress(0);
      toast.error(msg);
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
      if (progressRef.current) {
        clearInterval(progressRef.current);
        progressRef.current = null;
      }
      if (typeof sessionStorage !== "undefined") sessionStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setLoading(true);
    setError(null);
    setProgress(0);
    try {
      const { job_id } = await postUploadVideo({
        file,
        site_id: siteId || undefined,
        camera_id: cameraId || undefined,
      });
      setJobId(job_id);
      setStatus("processing");
      setProgress(5);
      if (typeof sessionStorage !== "undefined") {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ jobId: job_id, fileName: file.name }));
      }
      if (pollRef.current) clearInterval(pollRef.current);
      pollRef.current = setInterval(() => pollJob(job_id), 3000);
      // Barra de progreso simulada (hasta ~85%, el resto cuando termine)
      let p = 5;
      if (progressRef.current) clearInterval(progressRef.current);
      progressRef.current = setInterval(() => {
        p = Math.min(p + 1, 85);
        setProgress(p);
      }, (ESTIMATED_PROCESSING_SEC * 1000) / 80);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Upload failed";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (typeof sessionStorage === "undefined") return;
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const { jobId: storedId } = JSON.parse(raw);
      if (storedId && !jobId) {
        setJobId(storedId);
        setStatus("processing");
        setProgress(20);
        if (pollRef.current) clearInterval(pollRef.current);
        pollRef.current = setInterval(() => pollJob(storedId), 3000);
        if (progressRef.current) clearInterval(progressRef.current);
        let p = 20;
        progressRef.current = setInterval(() => {
          p = Math.min(p + 1, 85);
          setProgress(p);
        }, (ESTIMATED_PROCESSING_SEC * 1000) / 65);
      }
    } catch {
      sessionStorage.removeItem(STORAGE_KEY);
    }
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
      if (progressRef.current) clearInterval(progressRef.current);
    };
  }, [pollJob, jobId]);

  useEffect(
    () => () => {
      if (pollRef.current) clearInterval(pollRef.current);
      if (progressRef.current) clearInterval(progressRef.current);
    },
    []
  );

  const validExt = file && EXT.some((e) => file.name.toLowerCase().endsWith(e));
  const validSize = file && file.size <= MAX_MB * 1024 * 1024;
  const isProcessing = loading || status === "processing";
  const canSubmit = file && validExt && validSize && !isProcessing;

  return (
    <>
      <Header
        title="Upload video"
        subtitle="Traffic analysis from a video file"
        breadcrumbs={[{ label: "Upload" }]}
      />
      <div className="p-6 max-w-4xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Columna principal: upload + botón */}
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] p-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div
                  className={`rounded-xl border-2 border-dashed p-8 text-center transition ${
                    file ? "border-[var(--accent-blue)] bg-[var(--accent-blue-muted)]" : "border-[var(--border-default)]"
                  }`}
                >
                  <input
                    type="file"
                    accept={EXT.join(",")}
                    onChange={handleFileChange}
                    className="hidden"
                    id="video-input"
                    disabled={isProcessing}
                  />
                  <label
                    htmlFor="video-input"
                    className={`flex flex-col items-center gap-3 ${isProcessing ? "cursor-not-allowed opacity-70" : "cursor-pointer"}`}
                  >
                    <Upload className="h-12 w-12 text-[var(--text-muted)]" />
                    <span className="text-sm text-[var(--text-secondary)]">
                      {file ? file.name : "Drag or select a video"}
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">
                      {EXT.join(", ")} · Max {MAX_MB}MB
                    </span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
                      Site
                    </label>
                    <select
                      value={siteId}
                      onChange={(e) => setSiteId(e.target.value)}
                      className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-4 py-2 text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)]/30"
                    >
                      <option value="">Unassigned</option>
                      {sites.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
                      Camera
                    </label>
                    <select
                      value={cameraId}
                      onChange={(e) => setCameraId(e.target.value)}
                      disabled={!siteId}
                      className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-4 py-2 text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)]/30 disabled:opacity-50"
                    >
                      <option value="">Unassigned</option>
                      {cameras.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {file && !validExt && (
                  <p className="text-sm text-[var(--accent-rose)]">Unsupported format. Use: {EXT.join(", ")}</p>
                )}
                {file && !validSize && (
                  <p className="text-sm text-[var(--accent-rose)]">File exceeds {MAX_MB}MB</p>
                )}

                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[var(--accent-blue)] text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Uploading…
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" />
                      Analyze video
                    </>
                  )}
                </button>
              </form>
            </div>

            {error && (
              <div className="rounded-xl border border-red-500/30 bg-red-950/20 p-4 text-red-400 text-sm">
                {error}
              </div>
            )}
          </div>

          {/* Columna derecha: estado y progreso */}
          <div className="space-y-6">
            <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] p-6">
              <h3 className="text-sm font-medium text-[var(--text-secondary)] mb-4 flex items-center gap-2">
                <Film className="h-4 w-4" />
                Processing status
              </h3>
              {!status && !loading && (
                <p className="text-sm text-[var(--text-muted)]">
                  Select a video and click "Analyze video" to start.
                </p>
              )}
              {(status === "processing" || loading) && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Loader2 className="h-5 w-5 animate-spin text-[var(--accent-blue)] shrink-0" />
                    <span className="text-sm text-[var(--text-secondary)]">
                      {loading ? "Uploading file…" : "Processing video (1–3 min typical)…"}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-[var(--text-muted)]">
                      <span>Progress</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--bg-muted)] overflow-hidden">
                      <div
                        className="h-full bg-[var(--accent-blue)] transition-all duration-500 ease-out"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <p className="text-xs text-[var(--text-tertiary)]">
                      ~30 s of video are analyzed. Results will appear in Runs.
                    </p>
                  </div>
                </div>
              )}
              {status === "done" && (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-[var(--accent-emerald)] shrink-0" />
                    <span className="text-sm text-[var(--text-secondary)]">Processed successfully</span>
                  </div>
                  <Link
                    href="/runs"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent-blue-muted)] text-[var(--accent-blue)] hover:opacity-90 transition text-sm font-medium"
                  >
                    <BarChart3 className="h-4 w-4" />
                    View runs →
                  </Link>
                </div>
              )}
              {status === "error" && (
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <XCircle className="h-5 w-5 text-[var(--accent-rose)] shrink-0 mt-0.5" />
                    <div className="text-sm text-[var(--text-muted)]">
                      {error ? error : "Processing error. Try a shorter video."}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setJobId(null);
                      setStatus(null);
                      setError(null);
                      setFile(null);
                      setProgress(0);
                      if (typeof sessionStorage !== "undefined") sessionStorage.removeItem(STORAGE_KEY);
                    }}
                    className="text-sm font-medium text-[var(--accent-blue)] hover:underline"
                  >
                    Try again
                  </button>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] p-5">
              <h3 className="text-sm font-medium text-[var(--text-secondary)] mb-3">What is analyzed?</h3>
              <ul className="text-xs text-[var(--text-muted)] space-y-2">
                <li>· Person and vehicle detection (YOLO)</li>
                <li>· Per-second counts and KPIs</li>
                <li>· ML flow predictions</li>
                <li>· Upload to Supabase for reports</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
