# PLANIFICACION SPRINT 2:
# Sprint 2 — Umbral, alertas, panel y resumen

## Sprint Goal
Responder la pregunta base: el administrador identifica los salones que superaron su
`pct_aviso`, con brecha, panel ordenado y resumen, validado con el dataset dorado
(RN-04, RN-05).

## Duración y equipo
- Duración: 1 semana (5 días hábiles). `N_días = 5`.
- Equipo: 1 desarrollador.
- Disponibilidad: 4 h reales/día → 20 h reales por sprint.

## Capacidad
Definida por:  
$H_I(H_{RD}) = H_{RD} \times 0.65$

Despejando las horas reales necesarias para el compromiso:  
$H_{RD} = H_I / 0.65$

| Concepto | Valor |
|---|---|
| Compromiso (horas ideales) | 11 h |
| Horas reales requeridas = 11 / 0.65 | ≈ 16.92 h |
| Horas reales disponibles (5 × 4) | 20 h |
| Capacidad en horas ideales = 20 × 0.65 | 13 h |
| Verificación | 11 ≤ 13 → holgura de 2 h ideales (~15 %) |

## Sprint Backlog (historias + tareas)

| ID | Elemento | h ideales | Estado |
|---|---|---:|---|
| H5 | **Configurar `pct_aviso` por salón** | **2** | Hecha |
| T5.1 | `UPDATE pct_aviso` con validación (>0, ≤100, o NULL) | 1 | Hecha |
| T5.2 | Pruebas: NULL→80; 80→NULL; fuera de rango rechazado | 1 | Hecha |
| H6 | **Consultar alertas con brecha** | **4** | Hecha |
| T6.1 | Vista `v_alerta_aforo` (`pct > pct_aviso`, `IS NOT NULL`, `brecha`) | 1.5 | Hecha |
| T6.2 | Prueba dataset dorado: Salón A alerta, brecha 10 | 0.5 | Hecha |
| T6.3 | Pruebas borde: B igualdad no alerta; C NULL no alerta | 1 | Hecha |
| T6.4 | Consulta / pantalla de alertas | 1 | Hecha |
| H7 | **Panel ordenado por brecha descendente** | **3** | Hecha |
| T7.1 | UI del panel con `ORDER BY brecha DESC` | 1.5 | Hecha |
| T7.2 | Pruebas: orden con varias alertas; panel vacío | 1 | Hecha |
| T7.3 | Verificar exclusión de igualdad y NULL del panel | 0.5 | Hecha |
| H8 | **Resumen de la pregunta base** | **2** | Hecha |
| T8.1 | Consulta `COUNT(*)` + `COALESCE(SUM(brecha),0)` | 1 | Hecha |
| T8.2 | Pruebas: dorado→1 alerta / brecha 10; sin alertas→0 / 0 | 1 | Hecha |
| | **Total Sprint 2** | **11** | |

Orden sugerido por dependencias: H5 → H6 → H7 → H8.

## Burndown (día 0)
Fórmula: `pendiente_ideal(n) = Total − (Total / N_días) × n`  
Con `Total = 11` y `N_días = 5` → se queman 2.2 h ideales por día.

| Día (n) | Pendiente ideal (h) | Pendiente real (h) |
|---:|---:|---:|
| 0 | 11.0 | 11.0 |
| 1 | 8.8 | 10.0 |
| 2 | 6.6 | 8.0 |
| 3 | 4.4 | 7.0 |
| 4 | 2.2 | 3.0 |
| 5 | 0.0 | 0.0 |

> La columna **Real** se completa al cierre de cada día con las horas ideales restantes.

## Bitácora
Avance hacia el Goal + impedimentos.

| Día | Avance hacia el Goal | Impedimentos (y mitigación) |
|---:|---|---|
| 1 | "Construccion de Backend H1-H4" | Contruccion y adaptacion de logica |
| 2 | "Construccion de Backend H5-H8" | Ninguno |
| 3 | "Dockerizacion y pruebas" | Fallos con la dockerizacion y los puertos |
| 4 | "Fronend" | Dificultades en la aplicacion y prueba de endpoints |
| 5 | "Construccion del informe y DOD" | Ninguno |


## Definition of Done
- `pct_aviso` configurable por salón (rango válido o NULL).
- `v_alerta_aforo` cumple RN-04/05; dataset dorado: solo A alerta, brecha 10.
- Panel ordenado por brecha DESC; excluye igualdad y umbral NULL.
- Resumen: nº alertas = 1 y brecha total = 10 en el dorado; 0 / 0 sin alertas.

## Cierre (retrospectivo)

Todas las historias/tareas del backlog quedaron en **Hecha** al completar
la BD, la API y el frontend (verificación: `db/tests/verificacion.sql`
casos 1–14 y checklist manual de la guía 3 §13). El burndown «Real» y la
bitácora diaria no se registraron día a día; este cierre los sustituye
sin inventar datos. Definición de terminado: [`../dod.md`](../dod.md).