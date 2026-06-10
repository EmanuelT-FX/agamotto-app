"use client";

import { useState, useRef } from "react";
import { Play, ExternalLink, AlertCircle } from "lucide-react";

interface VideoPlayerProps {
  url: string;
}

export function VideoPlayer({ url }: VideoPlayerProps) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleError = (e: React.SyntheticEvent<HTMLVideoElement, Event>) => {
    const target = e.target as HTMLVideoElement;
    const err = target.error;
    const msg = err?.message || "No se pudo cargar el video";
    setError(msg);
    setLoading(false);
  };

  const handleCanPlay = () => {
    setLoading(false);
    setError(null);
  };

  return (
    <div className="relative w-full h-full min-h-[240px]">
      {error ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 bg-slate-900/80">
          <AlertCircle className="h-12 w-12 text-amber-400 mb-3" />
          <p className="text-sm text-slate-300 text-center mb-2">
            Error al cargar el video
          </p>
          <p className="text-xs text-slate-500 text-center mb-4 max-w-md">
            {error}
          </p>
          <p className="text-xs text-slate-500 text-center mb-4">
            Verifica que el bucket &quot;detections&quot; sea <strong>público</strong> en Supabase
            (Storage → detections → Configuration).
          </p>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 text-sm"
          >
            <ExternalLink className="h-4 w-4" />
            Abrir en nueva pestaña
          </a>
        </div>
      ) : (
        <>
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-900/50 z-10">
              <div className="h-8 w-8 rounded-full border-2 border-blue-500/50 border-t-blue-400 animate-spin" />
            </div>
          )}
          <video
            ref={videoRef}
            src={url}
            controls
            className="w-full h-full object-contain"
            playsInline
            preload="metadata"
            onError={handleError}
            onCanPlay={handleCanPlay}
          />
        </>
      )}
    </div>
  );
}
