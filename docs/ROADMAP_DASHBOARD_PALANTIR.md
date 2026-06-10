# Roadmap: Dashboard nivel Palantir

Plan paso a paso para transformar el frontend actual en un dashboard de nivel enterprise con gráficos avanzados, heatmaps, KPIs ricos y predicciones.

---

## Estado actual vs. objetivo

| Aspecto        | Ahora                         | Objetivo Palantir                                      |
|----------------|------------------------------|--------------------------------------------------------|
| KPIs           | 4 cards básicas              | Cards con tendencias, sparklines, comparativas         |
| Gráficos       | AreaChart/BarChart simple    | Multi-serie, stacked, con tooltips, leyendas claras    |
| Heatmaps       | No hay                       | Espacial (imagen) + temporal (dato) interactivo      |
| Predicciones   | No hay                       | Gráfico real vs. predicho + datos numéricos           |
| Datos por run  | Parcial (counts, kpis)       | interval_summary, zone_counts, asset_urls, predicciones |

---

## Datos ya disponibles (backend)

El tracker y Supabase ya generan:

- **asset_urls** (en `runs`): URLs públicas de imágenes → heatmap_car.png, heatmap_truck.png, temporal_heatmap.png, predictions_plot.png
- **zone_counts**: conteos por zona y clase (para heatmap interactivo)
- **interval_summary**: promedios por intervalo (para heatmap temporal)
- **predictions_timeseries.csv**: predicciones ML (solo en disco, aún no en Supabase)

---

## Pasos (en orden recomendado)

### Fase 1 — Exponer datos faltantes (backend, 1–2 h)

**1.1** Tabla `predictions_timeseries` en Supabase y subida desde el uploader.

- Crear tabla en Supabase (schema similar a `counts_timeseries`).
- Modificar `supabase_uploader.py` para subir `predictions_timeseries.csv`.
- Endpoint API: `GET /api/v1/runs/{id}/predictions`.

**1.2** Endpoints de API nuevos.

- `GET /api/v1/runs/{id}/intervals` → `interval_summary` (para heatmap temporal).
- `GET /api/v1/runs/{id}/zones` → ya existe; asegurar que devuelva datos útiles.
- Incluir `asset_urls` en la respuesta de `GET /api/v1/runs/{id}` (ya está en el schema).

**1.3** Endpoint de stats para el home.

- `GET /api/v1/stats/peaks` → ya existe (picos por hora).
- Opcional: `GET /api/v1/stats/trends` → tendencia de runs/día para sparklines.

---

### Fase 2 — Mostrar assets en el frontend (1–2 h)

**2.1** Sección “Visualizaciones” en la página de detalle de run.

- Usar `run.asset_urls` para mostrar:
  - `plots/heatmap_car.png`, `plots/heatmap_truck.png`, etc.
  - `plots/temporal_heatmap.png`
  - `plots/predictions_plot.png`
- Grid con imágenes responsivas (2–3 columnas).
- Lightbox/modal al hacer clic en una imagen.

**2.2** Enlaces a reportes.

- Mostrar botones/links a `dashboard_url` y `report_url` cuando existan.

---

### Fase 3 — Gráficos mejorados (2–3 h)

**3.1** Gráfico de conteos en el tiempo.

- Líneas separadas por clase (person, car, motorcycle, bus, truck).
- Colores distintos por clase.
- Tooltip con valores exactos.
- Leyenda clara.

**3.2** Gráfico de predicciones (cuando exista endpoint).

- Líneas sólidas = real.
- Líneas punteadas = predicho.
- Usar Recharts o Tremor con configuración adecuada.

**3.3** KPIs por clase.

- Mostrar avg, max, p90, p95 en tarjetas o tabla.
- O bar chart agrupado (avg vs max por clase).
- Evitar barras negras poco legibles.

---

### Fase 4 — Heatmap temporal interactivo (2–3 h)

**4.1** Heatmap a partir de `interval_summary`.

- Eje X: intervalo de tiempo (start/end).
- Eje Y: clases (person, car, …) o zonas.
- Color: intensidad (promedio de conteo).
- Usar librería: Recharts (custom), `react-heatmap-grid`, o `nivo` (heatmap).
- Alternativa: matriz HTML/CSS con celdas coloreadas según valor.

**4.2** Heatmap de picos por hora (home).

- Datos de `GET /api/v1/stats/peaks`.
- Eje X: hora.
- Eje Y: día (si hay varios días) o “últimas 24h”.
- Mostrar patrones de congestión por hora.

---

### Fase 5 — KPIs de nivel Palantir (1–2 h)

**5.1** Cards con sparklines.

- Cada KPI card con mini-gráfico de tendencia (últimos 7 días, etc.).
- Ej.: “Promedio diario” + sparkline.

**5.2** Comparativas.

- “Hoy vs. ayer”, “Esta semana vs. anterior”.
- Indicadores de subida/bajada (flechas, colores).

**5.3** Tabla de KPIs expandida.

- Todas las clases con avg, max, p90, p95.
- Posible ordenación por columna.

---

### Fase 6 — Diseño y UX (1–2 h)

**6.1** Tema oscuro consistente.

- Paleta unificada (blues, greens, ambers para estados).
- Contraste suficiente para gráficos.

**6.2** Layout tipo grid.

- Dashboard home: grid de widgets (cards, gráficos).
- Run detail: secciones bien separadas (KPIs → Conteos → Heatmaps → Predicciones → Alertas).

**6.3** Estados de carga y error.

- Skeletons mientras cargan datos.
- Mensajes claros si la API falla o no hay datos.
- Botón “Reintentar” donde tenga sentido.

---

### Fase 7 — Librerías sugeridas

| Librería           | Uso                                    |
|--------------------|----------------------------------------|
| **Recharts**       | Gráficos avanzados, multi-serie        |
| **Nivo**           | Heatmaps, gráficos complejos           |
| **Tremor**        | Cards, métricas, charts básicos        |
| **react-super-cluster** | Mapas con clusters (futuro)     |
| **Framer Motion**  | Animaciones suaves                     |

---

## Resumen de prioridades

| # | Tarea                               | Impacto | Esfuerzo |
|---|-------------------------------------|---------|----------|
| 1 | Mostrar heatmaps y predictions desde asset_urls | Alto    | Bajo     |
| 2 | Subir predicciones a Supabase + endpoint | Alto  | Medio    |
| 3 | Gráfico de conteos multi-serie mejorado | Alto | Bajo     |
| 4 | Endpoint intervals + heatmap temporal | Medio | Medio    |
| 5 | KPIs completos (p90, p95) + sparklines | Medio | Medio   |
| 6 | Heatmap picos por hora en home      | Medio  | Medio    |
| 7 | Diseño y estados de carga           | Medio  | Bajo     |

---

## Estado actual (implementado)

- ✅ Layout con sidebar oscuro y header
- ✅ KPIs en cards con iconos
- ✅ Gráfico de actividad (Recharts)
- ✅ Lista de runs con búsqueda
- ✅ Detalle de run: video player, heatmaps (desde asset_urls), gráficos multi-serie, KPIs por clase, alertas
- ✅ Subida de video (tracked_output.mp4) al usar --save-video + --upload-assets
- ✅ Placeholder para mapa (próxima fase)
