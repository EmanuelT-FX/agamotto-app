# Análisis: Mapa 2D/3D y estrategia nivel Palantir

## 1. Por qué necesitas el mapa

| Razón | Descripción |
|-------|-------------|
| **Contexto geográfico** | Ver dónde ocurre la congestión, no solo "cuánto" sino "dónde". |
| **Multi-sitio** | Con varias cámaras, cada una tiene su zona física. El mapa unifica la vista. |
| **Decisiones operativas** | "¿En qué entrada está más lleno?" → respuestas visuales inmediatas. |
| **Predicciones espaciales** | Las predicciones ML tienen sentido por cámara/zona, no solo global. |
| **Escalabilidad** | Cuando tengas 10+ cámaras, una tabla no basta; un mapa sí. |

---

## 2. Situación actual (videos sin cámaras)

- Los runs se procesan desde videos (sin `camera_id` ni coordenadas reales).
- El schema ya incluye `camera_lat`, `camera_lng`, `site_id`, `camera_id`.
- Las zonas son polígonos en píxeles del video (carretera, acera, etc.), no lat/lng.
- Los heatmaps actuales son imágenes estáticas (heatmap_car.png, etc.) sobre el frame del video.

**Consecuencia:** Hoy no hay ubicación geográfica real. El mapa necesita datos simulados o configurados manualmente para desarrollo.

---

## 3. Diseño propuesto del mapa

### 3.1 Fase preparatoria (ahora, sin cámaras)

**A. Tablas `sites` y `cameras`**

```
sites: id, name, lat, lng, address, timezone
cameras: id, site_id, name, lat, lng, orientation, zones_config_url
```

Cada run se asocia a `camera_id`. Los videos de prueba pueden usar un "sitio demo" con coordenadas fijas (ej. centro de tu campus).

**B. Configuración por video (manual por ahora)**

- Al procesar un video, puedes pasar `--site-id`, `--camera-id`, `--camera-lat`, `--camera-lng`.
- El uploader ya guarda esos campos en `runs`.
- Con un sitio/cámara demo, tendrás puntos en el mapa aunque los datos vengan de videos.

### 3.2 Dos tipos de mapa 2D

| Tipo | Dónde | Descripción |
|------|-------|-------------|
| **Mapa por run** | Detalle de cada run (`/runs/[id]`) | Mapa pequeño al lado del video mostrando la ubicación (lat/lng) de esa cámara. Enlace al mapa general. |
| **Mapa general** | Sección Mapa (`/map`) | Vista agregada con todos los runs, heatmaps de congestión, marcadores por cámara, drill-down a runs. |

### 3.3 Mapa 2D — Vista tipo Google Maps con heatmaps

| Funcionalidad | Descripción | Tecnología |
|---------------|-------------|------------|
| **Marcadores por cámara/sitio** | Pins en (lat, lng) con popup (nombre, último run, KPIs). | Mapbox GL / Leaflet |
| **Heatmap de congestión** | Intensidad por zona según `avg_total_count`, `max_total_count`, `zone_counts`. | Mapbox heatmap layer / Leaflet.heat |
| **Filtros** | Por sitio, cámara, rango de fechas, clase (car, person, etc.). | Frontend + API |
| **Capa de predicciones** | Zonas con predicción alta vs baja (ej. colores distintos). | Capas adicionales |
| **Drill-down** | Clic en marcador → ir a detalle del run o lista de runs de esa cámara. | Navegación |

**Flujo de datos:**

- `GET /api/v1/runs?camera_id=X` → runs de esa cámara.
- Cada run tiene `camera_lat`, `camera_lng`, `avg_total_count`, `max_total_count`.
- `zone_counts` (por zona) + `interval_summary` → intensidad temporal.
- Heatmap: radio alrededor de (lat, lng) proporcional a congestión o promedio de conteos.

**Librerías sugeridas:** Mapbox GL JS (mejor para heatmaps y 3D) o Leaflet + leaflet.heat (más simple).

### 3.4 Mapa 3D — Simulación y modificaciones IA

La idea: tener una copia 3D del entorno (calles, entradas, etc.) donde la IA pueda "probar" cambios (semáforos, carriles, rutas) y ver el impacto.

| Componente | Descripción | Enfoque |
|------------|-------------|---------|
| **Modelo 3D** | Representación del espacio físico (edificios, vías, cámaras). | Cesium + tiles 3D (Cesium ion / OSM buildings) o modelo custom (glTF). |
| **Datos sobre el 3D** | Congestión, predicciones, alertas como volumen/colores en el modelo. | Entidades 3D coloreadas por métrica. |
| **Copia para simulación** | Clon del modelo donde la IA aplica cambios. | Modificaciones programáticas (añadir semáforo virtual, cambiar flujo, etc.). |
| **IA / código de optimización** | "¿Qué pasa si añadimos un carril aquí?" → re-ejecutar predicciones o simulador. | Backend: modelo de tráfico o re-run de predicciones con parámetros alterados. |

**Implementación por fases:**

1. **Fase 1:** Vista 3D básica con Cesium/Mapbox 3D, marcadores de cámaras, colores por congestión.
2. **Fase 2:** Capa de predicciones sobre el 3D (ej. zonas que se congestionarán).
3. **Fase 3:** Modo "simulación" — formulario/UI para cambiar parámetros (ej. "añadir semáforo en zona X") y ver resultado en predicciones.
4. **Fase 4:** IA que propone mejoras automáticamente a partir de patrones y predicciones.

---

## 4. Cómo llevarlo a nivel Palantir

Palantir se caracteriza por: **fusión de datos**, **situational awareness**, **graph analytics**, **simulaciones "what-if"** y **decision support**.

### 4.1 Pilares a implementar

| Pilar | Qué es | Cómo en Agamotto |
|-------|--------|-------------------|
| **Single source of truth** | Todos los datos en un grafo/conjunto unificado. | Supabase como backend único; `runs` ↔ `cameras` ↔ `sites` ↔ `zone_counts` ↔ `predictions`. |
| **Situational awareness** | Saber qué está pasando ahora y dónde. | Mapa 2D con estado en tiempo cuasi-real por cámara (o por último run). |
| **Temporal analytics** | Ver patrones en el tiempo. | Gráficos de conteos, heatmaps temporales, predicciones. Ya los tienes. |
| **Spatial analytics** | Ver patrones en el espacio. | Mapa con heatmaps por zona, comparación entre sitios. |
| **What-if / simulación** | Probar escenarios sin ejecutarlos. | Modo 3D de simulación: "¿y si cambiamos X?" → actualizar predicciones. |
| **Decision support** | Recomendaciones accionables. | Alertas + predicciones → sugerencias: "Considerar carril adicional en entrada norte". |

### 4.2 Roadmap hacia "Palantir"

| Fase | Entregable | Impacto |
|------|------------|---------|
| **1. Datos geográficos** | Tablas `sites`, `cameras`; runs con `camera_id` y coordenadas. | Base para todo lo espacial. |
| **2. Mapa 2D operativo** | Marcadores + heatmaps + filtros + drill-down. | Situational awareness. |
| **3. Vista 3D** | Cesium/Mapbox 3D con cámaras y métricas. | Visualización avanzada. |
| **4. Simulador what-if** | UI para modificar parámetros y ver impacto en predicciones. | Decision support. |
| **5. IA de optimización** | Modelo que propone mejoras (rutas, semáforos, carriles). | Nivel Palantir. |
| **6. Grafos y relaciones** | "Esta cámara afecta a esta otra porque comparten vía" — grafo de dependencias. | Análisis de red. |

---

## 5. Orden de implementación recomendado

### Ahora (sin cámaras físicas)

1. **Crear tablas `sites` y `cameras`** en Supabase.
2. **Sitio y cámara demo** con coordenadas fijas (ej. campus).
3. **Pasar `--site-id`, `--camera-id`, `--camera-lat`, `--camera-lng`** al procesar videos para poblar `runs`.
4. **Mapa 2D básico** en `/map`: Mapbox o Leaflet con marcador del sitio demo, lista de runs de esa cámara.
5. **Heatmap por marcador**: radio/color según `avg_total_count` o `max_total_count` del último run.

### Cuando instales cámaras

6. Registrar cada cámara en `cameras` con lat/lng reales.
7. El tracker/cámara envía `camera_id` en cada run.
8. Expandir mapa: múltiples marcadores, filtros por sitio/cámara.
9. Heatmaps agregados por zona geográfica.

### Después

10. Vista 3D (Cesium/Mapbox 3D).
11. Modo simulación what-if.
12. IA de optimización de tráfico.

---

## 6. Resumen ejecutivo

- **Mapa 2D:** Congestión por zona tipo Google Maps, con heatmaps sobre ubicaciones de cámaras. Necesita `sites`/`cameras` y coordenadas (aunque sean de un sitio demo).
- **Mapa 3D:** Copia del entorno donde la IA/código aplica cambios y se visualiza el impacto. Requiere Cesium/Mapbox 3D y un backend de simulación.
- **Nivel Palantir:** Fusión de datos espaciales + temporales + predicciones + simulaciones what-if + recomendaciones. Se construye paso a paso sobre el mapa 2D, luego 3D y simulador.

---

## 7. Estado actual y pasos siguientes

### ✅ Hecho

| Componente | Estado |
|------------|--------|
| Tablas `sites` y `cameras` | Migración lista |
| Sitio/cámara demo | Configurado (Dubai) |
| Mapa por run | Mapa pequeño al lado del video en `/runs/[id]` con ubicación de la cámara |
| Mapa general | `/map` con heatmaps, marcadores, drill-down a runs |
| Procesar video con coords | `--site-id`, `--camera-id`, `--camera-lat`, `--camera-lng` |

### Próximos pasos

1. **Filtros en mapa general**: Por sitio, cámara, rango de fechas.
2. **Rango de fechas**: Filtrar runs por período para el heatmap.
3. **Vista 3D**: Cesium/Mapbox 3D con cámaras y métricas.
4. **Simulador what-if**: UI para cambiar parámetros y ver impacto.
