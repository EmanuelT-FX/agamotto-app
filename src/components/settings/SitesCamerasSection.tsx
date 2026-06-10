"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getSites,
  getCameras,
  createSite,
  updateSite,
  deleteSite,
  createCamera,
  updateCamera,
  deleteCamera,
  type SitePoint,
  type CameraPoint,
} from "@/lib/api";
import {
  MapPin,
  Video,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  X,
  ChevronDown,
  ChevronRight,
} from "lucide-react";

function SiteForm({
  site,
  onSave,
  onCancel,
}: {
  site?: SitePoint | null;
  onSave: (data: { name: string; lat: number; lng: number; address?: string; timezone?: string }) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(site?.name ?? "");
  const [lat, setLat] = useState(site?.lat?.toString() ?? "");
  const [lng, setLng] = useState(site?.lng?.toString() ?? "");
  const [address, setAddress] = useState(site?.address ?? "");
  const [timezone, setTimezone] = useState(site?.timezone ?? "America/Lima");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const latNum = parseFloat(lat);
    const lngNum = parseFloat(lng);
    if (isNaN(latNum) || isNaN(lngNum)) return;
    onSave({ name: name.trim(), lat: latNum, lng: lngNum, address: address || undefined, timezone: timezone || undefined });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <input
        type="text"
        placeholder="Nombre del sitio"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
        required
      />
      <div className="grid grid-cols-2 gap-2">
        <input
          type="number"
          step="any"
          placeholder="Latitud"
          value={lat}
          onChange={(e) => setLat(e.target.value)}
          className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:outline-none"
          required
        />
        <input
          type="number"
          step="any"
          placeholder="Longitud"
          value={lng}
          onChange={(e) => setLng(e.target.value)}
          className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:outline-none"
          required
        />
      </div>
      <input
        type="text"
        placeholder="Dirección (opcional)"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
      />
      <input
        type="text"
        placeholder="Timezone"
        value={timezone}
        onChange={(e) => setTimezone(e.target.value)}
        className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
      />
      <div className="flex gap-2">
        <button type="submit" className="px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-white text-sm font-medium">
          Guardar
        </button>
        <button type="button" onClick={onCancel} className="px-3 py-1.5 rounded-lg border border-[var(--border-default)] text-sm">
          Cancelar
        </button>
      </div>
    </form>
  );
}

function CameraForm({
  camera,
  sites,
  initialSiteId,
  onSave,
  onCancel,
}: {
  camera?: CameraPoint | null;
  sites: SitePoint[];
  initialSiteId?: string;
  onSave: (data: { site_id: string; name: string; lat: number; lng: number; orientation?: string }) => void;
  onCancel: () => void;
}) {
  const [siteId, setSiteId] = useState(camera?.site_id ?? initialSiteId ?? sites[0]?.id ?? "");
  const [name, setName] = useState(camera?.name ?? "");
  const [lat, setLat] = useState(camera?.lat?.toString() ?? "");
  const [lng, setLng] = useState(camera?.lng?.toString() ?? "");
  const [orientation, setOrientation] = useState(camera?.orientation ?? "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const latNum = parseFloat(lat);
    const lngNum = parseFloat(lng);
    if (isNaN(latNum) || isNaN(lngNum) || !siteId) return;
    onSave({ site_id: siteId, name: name.trim(), lat: latNum, lng: lngNum, orientation: orientation || undefined });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <select
        value={siteId}
        onChange={(e) => setSiteId(e.target.value)}
        className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
        required
      >
        <option value="">Seleccionar sitio</option>
        {sites.map((s) => (
          <option key={s.id} value={s.id}>{s.name}</option>
        ))}
      </select>
      <input
        type="text"
        placeholder="Nombre de la cámara"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
        required
      />
      <div className="grid grid-cols-2 gap-2">
        <input
          type="number"
          step="any"
          placeholder="Latitud"
          value={lat}
          onChange={(e) => setLat(e.target.value)}
          className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:outline-none"
          required
        />
        <input
          type="number"
          step="any"
          placeholder="Longitud"
          value={lng}
          onChange={(e) => setLng(e.target.value)}
          className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:outline-none"
          required
        />
      </div>
      <input
        type="text"
        placeholder="Orientación (opcional)"
        value={orientation}
        onChange={(e) => setOrientation(e.target.value)}
        className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:outline-none"
      />
      <div className="flex gap-2">
        <button type="submit" className="px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-white text-sm font-medium">
          Guardar
        </button>
        <button type="button" onClick={onCancel} className="px-3 py-1.5 rounded-lg border border-[var(--border-default)] text-sm">
          Cancelar
        </button>
      </div>
    </form>
  );
}

export function SitesCamerasSection() {
  const queryClient = useQueryClient();
  const [expandedSite, setExpandedSite] = useState<string | null>(null);
  const [siteForm, setSiteForm] = useState<{ mode: "create" | "edit"; site?: SitePoint } | null>(null);
  const [cameraForm, setCameraForm] = useState<{ mode: "create" | "edit"; siteId: string; camera?: CameraPoint } | null>(null);

  const { data: sites = [], isLoading } = useQuery({
    queryKey: ["sites"],
    queryFn: getSites,
  });

  const { data: allCameras = [] } = useQuery({
    queryKey: ["cameras"],
    queryFn: () => getCameras(),
  });

  const camerasBySite: Record<string, CameraPoint[]> = {};
  sites.forEach((s) => {
    camerasBySite[s.id] = allCameras.filter((c) => c.site_id === s.id);
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["sites"] });
    queryClient.invalidateQueries({ queryKey: ["cameras"] });
  };

  const handleCreateSite = async (data: { name: string; lat: number; lng: number; address?: string; timezone?: string }) => {
    await createSite(data);
    invalidate();
    setSiteForm(null);
  };

  const handleUpdateSite = async (data: { name: string; lat: number; lng: number; address?: string; timezone?: string }) => {
    if (!siteForm?.site) return;
    await updateSite(siteForm.site.id, data);
    invalidate();
    setSiteForm(null);
  };

  const handleDeleteSite = async (siteId: string) => {
    if (!confirm("¿Eliminar este sitio? Primero debes eliminar sus cámaras.")) return;
    await deleteSite(siteId);
    invalidate();
  };

  const handleCreateCamera = async (data: { site_id: string; name: string; lat: number; lng: number; orientation?: string }) => {
    await createCamera(data);
    invalidate();
    setCameraForm(null);
  };

  const handleUpdateCamera = async (data: { site_id: string; name: string; lat: number; lng: number; orientation?: string }) => {
    if (!cameraForm?.camera) return;
    await updateCamera(cameraForm.camera.id, data);
    invalidate();
    setCameraForm(null);
  };

  const handleDeleteCamera = async (cameraId: string) => {
    if (!confirm("¿Eliminar esta cámara?")) return;
    await deleteCamera(cameraId);
    invalidate();
  };

  return (
    <section className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] p-6">
      <h2 className="text-base font-semibold text-[var(--text-primary)] flex items-center gap-2 mb-4">
        <MapPin className="h-5 w-5 text-[var(--accent-primary)]" />
        Sitios y cámaras
      </h2>
      <p className="text-sm text-[var(--text-secondary)] mb-4">
        Gestiona los lugares (campus, edificios) y las cámaras asociadas. Se usan en el mapa y al subir videos.
      </p>

      {siteForm && (
        <div className="mb-4 p-4 rounded-lg border border-[var(--accent-primary)]/40 bg-[var(--accent-primary-muted)]/20">
          <h3 className="text-sm font-medium mb-2">
            {siteForm.mode === "create" ? "Nuevo sitio" : "Editar sitio"}
          </h3>
          <SiteForm
            site={siteForm.site}
            onSave={siteForm.mode === "create" ? handleCreateSite : handleUpdateSite}
            onCancel={() => setSiteForm(null)}
          />
        </div>
      )}

      {cameraForm && (
        <div className="mb-4 p-4 rounded-lg border border-[var(--accent-primary)]/40 bg-[var(--accent-primary-muted)]/20">
          <h3 className="text-sm font-medium mb-2">
            {cameraForm.mode === "create" ? "Nueva cámara" : "Editar cámara"}
          </h3>
          <CameraForm
            camera={cameraForm.camera}
            sites={sites}
            initialSiteId={cameraForm.mode === "create" ? cameraForm.siteId : undefined}
            onSave={cameraForm.mode === "create" ? handleCreateCamera : handleUpdateCamera}
            onCancel={() => setCameraForm(null)}
          />
        </div>
      )}

      <button
        onClick={() => setSiteForm({ mode: "create" })}
        className="flex items-center gap-2 px-3 py-2 mb-4 rounded-lg bg-[var(--accent-primary-muted)] text-[var(--accent-primary)] font-medium text-sm hover:opacity-90"
      >
        <Plus className="h-4 w-4" />
        Nuevo sitio
      </button>

      {isLoading ? (
        <div className="flex items-center gap-2 text-[var(--text-muted)]">
          <Loader2 className="h-4 w-4 animate-spin" />
          Cargando…
        </div>
      ) : (
        <div className="space-y-2">
          {sites.map((site) => (
            <SiteRow
              key={site.id}
              site={site}
              cameras={(camerasBySite[site.id] ?? []) as CameraPoint[]}
              expanded={expandedSite === site.id}
              onToggle={() => setExpandedSite((x) => (x === site.id ? null : site.id))}
              onEditSite={() => setSiteForm({ mode: "edit", site })}
              onDeleteSite={() => handleDeleteSite(site.id)}
              onAddCamera={() => setCameraForm({ mode: "create", siteId: site.id })}
              onEditCamera={(c) => setCameraForm({ mode: "edit", siteId: site.id, camera: c })}
              onDeleteCamera={handleDeleteCamera}
            />
          ))}
          {sites.length === 0 && !isLoading && (
            <p className="text-sm text-[var(--text-muted)]">No hay sitios. Crea uno para comenzar.</p>
          )}
        </div>
      )}
    </section>
  );
}

function SiteRow({
  site,
  cameras,
  expanded,
  onToggle,
  onEditSite,
  onDeleteSite,
  onAddCamera,
  onEditCamera,
  onDeleteCamera,
}: {
  site: SitePoint;
  cameras: CameraPoint[];
  expanded: boolean;
  onToggle: () => void;
  onEditSite: () => void;
  onDeleteSite: () => void;
  onAddCamera: () => void;
  onEditCamera: (c: CameraPoint) => void;
  onDeleteCamera: (id: string) => void;
}) {
  const [deleting, setDeleting] = useState(false);

  return (
    <div className="rounded-lg border border-[var(--border-default)] overflow-hidden">
      <div
        className="flex items-center gap-2 p-3 cursor-pointer hover:bg-[var(--bg-hover)]"
        onClick={onToggle}
      >
        {expanded ? (
          <ChevronDown className="h-4 w-4 text-[var(--text-muted)]" />
        ) : (
          <ChevronRight className="h-4 w-4 text-[var(--text-muted)]" />
        )}
        <MapPin className="h-4 w-4 text-[var(--accent-primary)]" />
        <span className="font-medium text-[var(--text-primary)]">{site.name}</span>
        <span className="text-xs text-[var(--text-muted)]">({site.lat}, {site.lng})</span>
        <span className="ml-auto text-xs text-[var(--text-muted)]">{cameras.length} cámara(s)</span>
      </div>
      {expanded && (
        <div className="border-t border-[var(--border-default)] p-3 bg-[var(--bg-muted)]/30">
          <div className="flex gap-2 mb-3">
            <button
              onClick={(e) => { e.stopPropagation(); onEditSite(); }}
              className="flex items-center gap-1.5 px-2 py-1 rounded text-xs border border-[var(--border-default)] hover:bg-[var(--bg-hover)]"
            >
              <Pencil className="h-3 w-3" />
              Editar sitio
            </button>
            <button
              onClick={async (e) => {
                e.stopPropagation();
                setDeleting(true);
                await onDeleteSite();
                setDeleting(false);
              }}
              disabled={deleting || cameras.length > 0}
              className="flex items-center gap-1.5 px-2 py-1 rounded text-xs border border-[var(--accent-rose)]/50 text-[var(--accent-rose)] hover:bg-[var(--accent-rose-muted)] disabled:opacity-50"
            >
              {deleting ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
              Eliminar
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onAddCamera(); }}
              className="flex items-center gap-1.5 px-2 py-1 rounded text-xs bg-[var(--accent-primary-muted)] text-[var(--accent-primary)] hover:opacity-90"
            >
              <Plus className="h-3 w-3" />
              Nueva cámara
            </button>
          </div>
          {cameras.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">Sin cámaras en este sitio</p>
          ) : (
            <ul className="space-y-2">
              {cameras.map((cam) => (
                <li
                  key={cam.id}
                  className="flex items-center gap-2 p-2 rounded bg-[var(--bg-elevated)]"
                >
                  <Video className="h-4 w-4 text-[var(--text-muted)]" />
                  <span className="text-sm">{cam.name}</span>
                  <span className="text-xs text-[var(--text-muted)]">({cam.lat}, {cam.lng})</span>
                  <button
                    onClick={() => onEditCamera(cam)}
                    className="ml-auto p-1 rounded hover:bg-[var(--bg-hover)]"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  <button
                    onClick={async () => {
                      if (confirm("¿Eliminar esta cámara?")) await onDeleteCamera(cam.id);
                    }}
                    className="p-1 rounded hover:bg-[var(--accent-rose-muted)] text-[var(--accent-rose)]"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
