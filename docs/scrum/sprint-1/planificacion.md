# PLANIFICACION SPRINT 1:

## Sprint Backlog:
# Sprint 1 — Maestro, eventos y saldo derivado

## Sprint Goal
Registrar salones y eventos de acceso válidos, y consultar la ocupación derivada en
tiempo real, rechazando toda operación inválida y sin almacenar saldos editables
(RN-01, RN-02, RN-03).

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
| Compromiso (horas ideales) | 13 h |
| Horas reales requeridas = 13 / 0.65 | 20 h |
| Horas reales disponibles (5 × 4) | 20 h |
| Capacidad en horas ideales = 20 × 0.65 | 13 h |
| Verificación | 13 ≤ 13 → cabe justo (100 %, sin holgura) |


## Sprint Backlog (historias + tareas)

| ID | Elemento | h ideales | Estado |
|---|---|---:|---|
| H1 | **Registrar salón maestro** | **2** | Hecha |
| T1.1 | DDL tabla `salon` (`UNIQUE(nombre)`, `CHECK capacidad>0`) + pruebas | 1 | Hecha |
| T1.2 | Flujo de registro de salón + prueba de nombre duplicado rechazado | 1 | Hecha |
| H2 | **Registrar INGRESO con validación de capacidad** | **4** | Hecha |
| T2.1 | DDL tabla `acceso` (FK, `CHECK tipo`, `CHECK cantidad>0`) | 1 | Hecha |
| T2.2 | Registro de INGRESO (`INSERT` transaccional) | 1 | Hecha |
| T2.3 | Trigger `fn_validar_acceso`: validación de capacidad + bloqueo `FOR UPDATE` | 1.5 | Hecha |
| T2.4 | Pruebas: límite exacto permitido; exceso rechazado sin registro | 0.5 | Hecha |
| H3 | **Registrar SALIDA con regla de rechazo** | **4** | Hecha |
| T3.1 | Registro de SALIDA (`INSERT` transaccional) | 1 | Hecha |
| T3.2 | Trigger: validación `salida ≤ ocupación` | 1 | Hecha |
| T3.3 | Pruebas: salida exacta→0; exceso rechazado; cantidad≤0 rechazada | 1 | Hecha |
| T3.4 | Manejo del error de rechazo (mensaje / 409 `problem+json`) | 1 | Hecha |
| H4 | **Consultar saldo derivado** | **3** | Hecha |
| T4.1 | Vista `v_ocupacion` (CTE, cast `numeric`, `pct`, `cupo`) | 1.5 | Hecha |
| T4.2 | Verificación manual con dataset dorado (A=90, B=80, C=95) | 1 | Hecha |
| T4.3 | Consulta / pantalla de ocupación | 0.5 | Hecha |
| | **Total Sprint 1** | **13** | |

Orden sugerido por dependencias: H1 → H2 → H3 → H4.

## Burndown (día 0)
Fórmula: `pendiente_ideal(n) = Total − (Total / N_días) × n`  
Con `Total = 13` y `N_días = 5` → se queman 2.6 h ideales por día.

| Día (n) | Pendiente ideal (h) | Pendiente real (h) |
|---:|---:|---:|
| 0 | 13.0 | 13.0 |
| 1 | 10.4 | 11 |
| 2 | 7.8 | 8.0 |
| 3 | 5.2 | 5.0 |
| 4 | 2.6 | 2.0 |
| 5 | 0.0 | 0.0 |

> La columna **Real** se completa al cierre de cada día con las horas ideales restantes.

## Bitácora
Avance hacia el Goal + impedimentos.

| Día | Avance hacia el Goal | Impedimentos (y mitigación) |
|---:|---|---|
| 1 | "Base de datos" | Niguna |
| 2 | "Triggers, Views, Seed" | Consideraciones de nuevos casos segun el enunciado |
| 3 | "Product Backlog" | Reconstruccion de matriz de decision para la toma de desiciones |
| 4 | "Modelado UML" | Decision del stack de frontend y backend |
| 5 | "Tablero Trello, MCP server" | Ninguna |


## Definition of Done
- Esquema `salon` / `acceso` creado con restricciones; trigger de rechazo activo.
- INGRESO/SALIDA válidos se registran; inválidos se rechazan sin dejar registro (RN-02).
- `v_ocupacion` reproduce el dataset dorado y el saldo = Σ eventos (RN-01).
- Pasan los casos borde: cantidad≤0, nombre duplicado, capacidad≤0, exceso de capacidad, salida>ocupación.

## Cierre (retrospectivo)

Todas las historias/tareas del backlog quedaron en **Hecha** al completar
la BD, la API y el frontend (verificación: `db/tests/verificacion.sql`
casos 1–14 y checklist manual de la guía 3 §13). El burndown «Real» y la
bitácora diaria no se registraron día a día; este cierre los sustituye
sin inventar datos. Definición de terminado: [`../dod.md`](../dod.md).

