# Salón de eventos — Control de aforo (SIS-0321 · P-12)

---
>**LINKS:** \
>**GITHUB:** *https://github.com/Isma777-exe/sis0321-Machaca-P-12.git* \
>**TRELLO:** *https://trello.com/b/qO8xsmJQ/sis0321-machaca-p-12-trello* \
>**YOUTUBE (video presentacion):**  *https://youtu.be/umg56U7eKMg* 

---


**Pregunta base:** ¿qué salones requieren **hoy** control de acceso por
proximidad al aforo?

El sistema responde con el **dataset dorado** precargado: de los tres
salones de ejemplo, solo el **Salón A** (90 % de ocupación, aviso al 80 %)
está en alerta, con una **brecha de 10,00 puntos**; el resumen del día es
**1 salón en alerta · brecha total 10,00 puntos**. El Salón B (80 % con
aviso al 80 %) no alerta porque la igualdad no cuenta, y el Salón C
(95 % sin umbral configurado) tampoco, porque sin umbral no hay alerta.

| Capa | Tecnología |
| --- | --- |
| Base de datos | PostgreSQL 18 (esquema, trigger de rechazo y vistas SQL) |
| Backend | ASP.NET Core (.NET 10), Clean Architecture, 9 endpoints |
| Frontend | React 19 + Vite + TypeScript + Tailwind CSS v4, servido por Nginx | (Se realizo con IA)

## Requisitos

**Ruta principal (Docker, cualquier equipo):** solo
[Git](https://git-scm.com/) y **Docker con Compose v2**
(`docker compose version`). No necesitas Node, .NET ni PostgreSQL
instalados en el host.

## Arranque rápido (Docker)

```bash
#Aplicar "sudo usermod -aG docker $USER" si es que no se asigno acceso al socker del usuario y reiniciar sesion (LINUX)
git clone https://github.com/Isma777-exe/sis0321-Machaca-P-12.git
cd sis0321-Machaca-P-12
cp .env.example .env     # valores locales de aula; edítalos si hay puertos ocupados
docker compose up --build -d
docker compose ps        # db (healthy), api y web levantados
```

| Servicio | URL |
| --- | --- |
| Frontend (Nginx) | <http://localhost:5173> |
| API — salud | <http://localhost:8080/salud> |
| API — salones | <http://localhost:8080/salones> |
| PostgreSQL (solo host) | `127.0.0.1:5434` |

Notas de arranque:

- La primera vez, PostgreSQL ejecuta solo los scripts `db/01_schema.sql`,
  `02_trigger.sql`, `03_views.sql` y `04_seed.sql` (en ese orden) y carga
  el dataset dorado. Esto ocurre **únicamente con el volumen vacío**: para
  reiniciar a los datos de ejemplo, `docker compose down -v` y volver a
  `docker compose up --build -d` (`-v` borra la base local).
- Los puertos se cambian en `.env` (`WEB_PORT`, `API_PORT`, `DB_PORT`).
  Si cambias `API_PORT`, reconstruye la web (`docker compose build web`):
  la URL de la API queda incrustada en el JS del navegador. La política
  CORS de la API autoriza los orígenes `localhost:5173` y
  `127.0.0.1:5173`; si cambias `WEB_PORT`, debes cambiar también esos
  orígenes en `src/Api/Program.cs` y reconstruir `api`.
- La contraseña por defecto de `.env.example` es solo para aula local:
  cámbiala en cualquier despliegue real (`.env` nunca se versiona).

### Verificación en 1 minuto

```bash
curl -s http://localhost:8080/salud          # {"estado":"operativo","postgres":"18.7 ..."}
curl -s http://localhost:8080/salones        # A 90/100, B 80/100, C 95/100
curl -s http://localhost:8080/resumen-aforo  # {"salonesEnAlerta":1,"brechaTotal":10.00}
curl -s http://localhost:8080/panel-aforo    # solo Salón A, brecha 10.00
curl -sI http://localhost:5173/ | grep -i cache-control   # no-cache
```

## Cómo usarlo (caso funcional)

Abre <http://localhost:5173>. La insignia superior debe verse verde
(“API operativa · PostgreSQL …”). Recorrido completo con el dorado:

1. **Leer el día (H8/H7/H6):** las tarjetas muestran **1** salón en
   alerta y **10,00 puntos** de brecha total; el panel lista solo al
   Salón A. El Salón B no aparece por igualdad (80 % = aviso 80 %) y el
   Salón C no aparece por tener el umbral en `NULL`.
2. **Ver detalle (H4):** en la tarjeta del Salón A → *Ver detalle*:
   ocupación 90 (90,00 %), cupo 10, ingresos 100, salidas 10. El saldo
   se deriva de los eventos, nunca se edita a mano (RN-01).
3. **Ingreso válido (H2):** en el Salón B registra un ingreso de **20** →
   queda al 100 %. Un ingreso más de **1** es rechazado con
   *“El ingreso supera la capacidad del salón.”* (409) y nada cambia (RN-02).
4. **Salida (H3):** una salida mayor que la ocupación en el Salón A es
   rechazada con *“La salida supera la ocupación actual.”* (409). Una
   salida válida recalcula ocupación, panel y resumen automáticamente.
5. **Crear salón (H1):** crea “Salón D” con capacidad 50 y sin aviso →
   aparece al 0 % con cupo 50. Repetir el nombre muestra *“Ya existe un
   salón con ese nombre.”* (409) sin duplicar la tarjeta.
6. **Umbral (H5):** abre el detalle del Salón C, fija el aviso en 80 →
   C entra al panel y el resumen sube a 2 alertas. Marca *Sin umbral* y
   guarda → C sale del panel aunque siga al 95 % (RN-05). Un aviso de 0 o
   101 es rechazado (400).

Si apagas la API (`docker compose stop api`), la insignia pasa a roja y
la página muestra el error legible; al reiniciarla, *Actualizar* lo
recupera todo. El pie colapsado **“Diagnóstico de la API (GET /)”** lista
las nueve rutas del servicio.

## Cómo leer la solución del caso

### Arquitectura

```text
Navegador ──GET /──────────────► Nginx (web:80) ──► index.html + assets (dist/)
Navegador ──fetch──────────────► http://localhost:8080/...  (API publicada, CORS)
API ──SQL──────────────────────► db:5432 (red interna de Compose; el navegador nunca la llama)
```

La verdad vive en la base: la **ocupación** es un saldo derivado
(`Σ INGRESO − Σ SALIDA`, vista `v_ocupacion`), el **trigger**
`fn_validar_acceso` rechaza lo inválido sin registrar nada, y las
**alertas** salen de `v_alerta_aforo`/`v_panel_aforo`/`v_resumen_aforo`.
El frontend solo pinta lo que responde la API: no recalcula porcentajes
ni decide quién está en alerta.

### Reglas de negocio (RN) aplicadas al dorado

| Regla | Enunciado | Ejemplo dorado |
| --- | --- | --- |
| RN-01 | La ocupación se deriva de los eventos; no hay saldo editable. | A: 100 ingresos − 10 salidas = 90 |
| RN-02 | Ingreso sobre capacidad o salida sobre ocupación: rechazo sin registro. | Ingreso 21 en B (80/100) → rechazado |
| RN-03 | Nombre único; capacidad > 0; cantidad > 0. | “Salón A” duplicado → rechazado |
| RN-04 | Alerta solo si `pct > pct_aviso`; la igualdad no alerta. | B: 80 % = 80 → sin alerta |
| RN-05 | `pct_aviso = NULL` ⇒ sin alerta hasta configurarlo. | C: 95 % sin umbral → sin alerta |

La **brecha** de un salón en alerta es `pct − pct_aviso` en puntos
porcentuales (A: 90 − 80 = 10,00). Esta lectura responde las decisiones
de la [matriz DSS](docs/dss/matriz-decision-indicador.md): a quién
supervisar hoy, a quién atender primero (mayor brecha) y cuánto cupo
queda en cada salón.

### Estructura del repositorio

```text
db/            01_schema.sql · 02_trigger.sql · 03_views.sql · 04_seed.sql · tests/
src/           Api · Application · Domain · Infrastructure (Clean Architecture)
frontend/      React + Vite + Tailwind (src/components/, api.ts, types.ts, ui.ts)
docs/          vision-alcance · dss/ · scrum/ (backlog, historias, sprints, DoD) · album-uml/
models/        fuentes PlantUML de los 9 diagramas UML
compose.yaml   servicios db, api y web
```

## Referencia de API (9 endpoints)

| Método | Ruta | Uso en la UI |
| --- | --- | --- |
| GET | `/` | Índice de rutas (pie de diagnóstico) |
| GET | `/salud` | Insignia de estado + versión de PostgreSQL |
| GET | `/salones` | Tarjetas de salones (H4) |
| GET | `/salones/{id}/ocupacion` | Detalle de un salón |
| POST | `/salones` | Crear salón (H1) · 409 si el nombre existe |
| POST | `/accesos` | Ingreso/salida (H2/H3) · 409 si viola RN-02 |
| PATCH | `/salones/{id}/aviso` | Fijar/quitar umbral (H5, `null` = sin umbral) |
| GET | `/alertas-aforo` | Total de alertas (H6) |
| GET | `/panel-aforo` | Panel ordenado por brecha DESC (H7) |
| GET | `/resumen-aforo` | Contadores de la pregunta base (H8) |

Los errores llegan como ProblemDetails (`application/problem+json`):
se muestra siempre su `title` — `400` forma inválida, `404` salón
inexistente, `409` regla de negocio, `503` base de datos no disponible.

## Ruta manual SQL (sin Docker)

Con PostgreSQL 18 y una base vacía, ejecuta en orden
`db/01_schema.sql` → `02_trigger.sql` → `03_views.sql` → `04_seed.sql`.
Luego, la verificación completa (casos 1–14: dorado, rechazos del
trigger y del esquema, panel ordenado y vacío) con credenciales de tu
entorno —nunca versionadas—:

```bash
export PGUSER_LOCAL=<tu_usuario> PGDATABASE_LOCAL=<tu_base>
psql -h 127.0.0.1 -p 5434 -U "$PGUSER_LOCAL" -d "$PGDATABASE_LOCAL" \
  -f db/tests/verificacion.sql
```

Es normal ver varios `ERROR` (los rechazos esperados) si no activas
`ON_ERROR_STOP`; cada caso usa `BEGIN/ROLLBACK` o se revierte, así que
el dorado no se contamina. Con Docker también puedes correrla dentro
del contenedor: `docker compose exec db psql -U aforo_dev -d aforo -f /docker-entrypoint-initdb.d/tests/verificacion.sql`.

## Desarrollo local (sin Compose)

1. Base: `docker compose up -d db` (o tu PostgreSQL 18 con los scripts
   01–04), y API: `docker compose up -d api` — o, con el SDK .NET 10,
   `dotnet run --project src/Api` con `Database__*` apuntando a tu base.
2. Frontend: `cd frontend && npm install && npm run dev` →
   <http://localhost:5173> recarga solo (HMR). Detén antes el servicio
   `web` de Docker si usa el mismo puerto.
3. `npm run build` en `frontend/` debe quedar en verde (el warning de
   lint `set-state-in-effect` sobre la carga inicial es conocido).

## Problemas frecuentes

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| `address already in use` en 5173/8080/5434 | Otro proceso (p. ej. `vite dev`) ocupa el puerto | Detén ese proceso o cambia `WEB_PORT`/`API_PORT`/`DB_PORT` en `.env` |
| La UI no cambia tras cambiar `API_PORT` | La URL quedó incrustada en el build anterior | `docker compose build web` y vuelve a levantar |
| El navegador bloquea por CORS | Origen distinto a `localhost:5173` | Usa ese origen/puerto, o ajusta `WithOrigins` en `Program.cs` y reconstruye `api` |
| El dorado no se recarga | Los scripts init solo corren con el volumen vacío | `docker compose down -v` y `docker compose up --build -d` |
| “API no disponible” en la página | Contenedor `api` detenido o base no sana | `docker compose ps` y `docker compose logs api db` |

## Documentación del proyecto

- [Visión, pregunta base y alcance](docs/vision-alcance.md) ·
  [Tema.md](Tema.md) (conceptos y RN-01…RN-05)
- [Matriz de decisión–indicador](docs/dss/matriz-decision-indicador.md)
- [Backlog e historias H1–H8](docs/scrum/historias-evidencia.md) ·
  [Sprint 1](docs/scrum/sprint-1/planificacion.md) ·
  [Sprint 2](docs/scrum/sprint-2/planificacion.md) ·
  [Definition of Done](docs/scrum/dod.md)
- [Álbum UML](docs/album-uml/) (9 diagramas, fuentes en `models/`) ·
  [Tablero Trello](https://trello.com/b/qO8xsmJQ/sis0321-machaca-p-12-trello)

Autor: Ismael Machaca Machaca — P-12, SIS-0321. El informe final
(`docs/Documento_PF.odt`) se construye en su propia tarea; mientras tanto
este README y la carpeta `docs/` son la fuente de verdad del proyecto.
