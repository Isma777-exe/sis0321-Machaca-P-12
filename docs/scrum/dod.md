# Definition of Done — cuándo una tarjeta puede pasar a «Hecho»

Una tarjeta solo pasa a **Hecho** si cumple **todos** los criterios de esta
lista y la evidencia queda registrada en un comentario de la tarjeta
(commit + salida de verificación). Lo contrario la devuelve a En Curso.
Base: [plantilla del tablero (§6)](../plantilla-tablero.md), historias
H1–H8 y reglas RN-01…RN-05 de [`Tema.md`](../../Tema.md).

## 1. Checklist genérica (toda tarjeta)

- [ ] Cumple todos sus criterios de aceptación.
- [ ] El código compila y el proyecto arranca desde cero.
- [ ] No rompe otras funcionalidades ya verificadas.
- [ ] Está documentada o tiene un ejemplo de uso (README / comentario en la tarjeta).
- [ ] Tiene pruebas cuando corresponde (verificación SQL o checklist manual §13 de la guía 3).
- [ ] Fue verificada por otro integrante (en equipo unipersonal: auto-revisión explícita comentada).
- [ ] El cambio está subido al repositorio (commit en la rama de trabajo `devel`).

## 2. Gate por capa (según la etiqueta de la tarjeta)

| Capa | Verificación mínima antes de «Hecho» |
| --- | --- |
| **Database** | Scripts `01–04` ejecutables en orden desde una base vacía en PostgreSQL 18; trigger `fn_validar_acceso` activo; `db/tests/verificacion.sql` completo en verde (casos 1–14); vistas `v_ocupacion`, `v_alerta_aforo`, `v_panel_aforo`, `v_resumen_aforo` contra el dataset dorado. |
| **Backend** | `dotnet publish` sin errores; los 9 endpoints responden; errores `400/404/409/503` como ProblemDetails con su `title`; preflight CORS `204` desde `http://localhost:5173`; arranque por Docker (`api` sana). |
| **Frontend** | `npm run build` en verde (lint solo con el warning previsto); checklist manual §13 de la guía 3 recorriada: lectura del dorado, creación, ingresos/salidas con rechazo 409 visible y cambio de umbral. React no recalcula: ocupación y alertas vienen del servidor. |
| **DevOps / Setup** | Instalación limpia probada (`docker compose up --build` en un clon nuevo): `db`, `api` y `web` levantados; `web` sirve `200` con `Cache-Control: no-cache`; asset inexistente → `404`. |
| **Docs** | El documento existe y no está vacío; enlaces internos válidos; **sin credenciales reales en el repo** (solo `.env.example` con valores locales de aula). |

## 3. Dataset dorado — valores que debe reproducir toda verificación

| Salón | Ingresos | Salidas | Ocupados | % | Cupo | `pct_aviso` | ¿Alerta? |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Salón A | 100 | 10 | 90 | 90,00 % | 10 | 80 | **Sí, brecha 10,00** |
| Salón B | 80 | 0 | 80 | 80,00 % | 20 | 80 | No (igualdad, RN-04) |
| Salón C | 95 | 0 | 95 | 95,00 % | 5 | `NULL` | No (sin umbral, RN-05) |

Resumen esperado: **1 salón en alerta · brecha total 10,00 puntos**.

Casos borde que deben verse rechazados sin dejar registro (RN-02/RN-03):
nombre duplicado, capacidad ≤ 0, cantidad ≤ 0 en ingreso y salida,
`pct_aviso` ≤ 0 o > 100, ingreso sobre capacidad y salida sobre ocupación.

## 4. Fuera del gate de «Hecho» (decisiones del proyecto)

Autenticación/JWT, React Router, suite automatizada de frontend y proxy
inverso de Nginx (guía 3 §12.6) están fuera de alcance: la verificación es
manual (§13) y el acceso navegador → API publica va con CORS. El informe
final (`docs/Documento_PF.odt`) se construye en su propia tarjeta y no
bloquea el «Hecho» de las tarjetas técnicas.
