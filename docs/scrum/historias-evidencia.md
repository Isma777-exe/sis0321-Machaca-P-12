# Historias de usuario - Evidencia

## Historias de usuario, Casos de uso, Trazabilidad
| Historia | CU | Diagramas que la sustentan | Evidencia técnica sugerida |
|---|---|---|---|
| H1 · Registrar salón maestro | CU1 | Casos de uso, Clases | `01_schema.sql`: `UNIQUE(nombre)`, `CHECK (capacidad > 0)` |
| H2 · Registrar ingreso | CU2 + CU4 | Casos de uso, Secuencia, Estados, Actividades | `INSERT` de `INGRESO` + trigger `fn_validar_acceso` + transacción. Si hay API: error `409` y `application/problem+json` |
| H3 · Registrar salida con rechazo | CU3 + CU4 | Casos de uso, Secuencia con `alt`, Estados, Actividades | `INSERT` de `SALIDA` + trigger `fn_validar_acceso` + prueba de salida mayor que ocupación |
| H4 · Consultar saldo derivado | CU5 | Clases, Objetos | Vista `v_ocupacion`: `Σ ingresos − Σ salidas`. Cálculo manual contra dataset dorado |
| H5 · Configurar umbral | CU6 | Estados: `SinUmbral` → `ConUmbral` | `UPDATE salon SET pct_aviso = ...` con validación de rango o `NULL` |
| H6 · Consultar alertas con brecha | CU7 | Clases, Secuencia | Vista `v_alerta_aforo` con `pct > pct_aviso` y `pct_aviso IS NOT NULL` |
| H7 · Ver panel ordenado | CU8 | Pantalla / UI | `SELECT * FROM v_alerta_aforo ORDER BY brecha DESC` |
| H8 · Resumen de la pregunta base | CU8 | Pantalla / Componentes | `COUNT(*)` y `COALESCE(SUM(brecha), 0)` desde `v_alerta_aforo` |

## Historias de usuario

### H1 · Registrar salón maestro
**Historia:**
Como **Administrador de Salón**, quiero **registrar un salón con nombre único y capacidad válida**, para **tener un maestro confiable de ambientes disponibles.**

**Criterios de aceptación:**
- Dado que no existe un salón con nombre “Salón A”, cuando registro un salón con nombre “Salón A”, capacidad 100 y pct_aviso NULL, entonces el salón se guarda correctamente en la tabla salon.
- Dado que ya existe un salón con nombre “Salón A”, cuando intento registrar otro salón con el mismo nombre, entonces la operación es rechazada y no se crea un registro duplicado.
- Dado que registro un salón, cuando la capacidad informada es 0 o negativa, entonces la operación es rechazada porque la capacidad debe ser mayor que cero.

Estimación: 2 horas ideales\
Valor: Alto \
Riesgo: Bajo

----
### H2 · Registrar ingreso, evento que suma
**Historia:**
Como **Administrador de Salón**, quiero **registrar un INGRESO con cantidad válida**, para **aumentar la ocupación real del salón sin superar su capacidad máxima.**

**Criterios de aceptación:**
- Dado un salón con capacidad 100 y ocupación 0, cuando registro un INGRESO de cantidad 80 con fecha válida, entonces el acceso se guarda y v_ocupacion muestra ocupación 80 y pct 80.
- Dado un salón con capacidad 100 y ocupación 95, cuando registro un INGRESO de cantidad 5, entonces el acceso se guarda y la ocupación queda exactamente en 100.

Estimación: 4 horas ideales\
Valor: Alto \
Riesgo: Medio

----
### H3 · Registrar salida, evento que resta, con regla de rechazo
**Historia:**
Como **Administrador de Salón**, quiero **registrar una SALIDA con validación de ocupación**, para **reducir el aforo actual sin obtener una ocupación negativa**

**Criterios de aceptación:**
- Dado un salón con ocupación 80, cuando registro una SALIDA de cantidad 30, entonces el acceso se guarda y la ocupación queda en 50.
- Dado un salón con ocupación 80, cuando registro una SALIDA de cantidad 80, entonces el acceso se guarda y la ocupación queda en 0.

Estimación: 4 horas ideales\
Valor: Alto \
Riesgo: Medio

----
### H4 · Consultar saldo derivado
**Historia:**
Como **Administrador de Salón**, quiero **consultar el saldo derivado desde los eventos de ingreso y salida**, para **conocer la ocupación real sin almacenar saldos editables.**

**Criterios de aceptación:**
- Dado un salón recién registrado y sin accesos, cuando consulto `v_ocupacion`, entonces el sistema muestra ingresos 0, salidas 0, ocupación 0, pct 0 y cupo igual a la capacidad.
- Dado un salón con capacidad 100, con un INGRESO de 100 y una SALIDA de 10, cuando consulto `v_ocupacion`, entonces el sistema muestra ingresos 100, salidas 10, ocupación 90, pct 90.00 y cupo 10.
- Dado que ocurre un nuevo acceso válido, cuando vuelvo a consultar `v_ocupacion`, entonces el saldo se recalcula automáticamente desde la tabla `acceso`, sin depender de un campo de ocupación editable.

Estimación: 4 horas ideales\
Valor: Alto \
Riesgo: Bajo

---
### H5 · Configurar umbral por salón
**Historia:**
Como **Administrador de Salón**, quiero **configurar el umbral `pct_aviso` por salón**, para **habilitar, ajustar o deshabilitar las alertas de aforo.**

**Criterios de aceptación:**
- Dado un salón con `pct_aviso` NULL, cuando configuro `pct_aviso = 80`, entonces el salón queda con umbral activo y podrá generar alerta si su porcentaje supera 80.
- Dado un salón con `pct_aviso = 80`, cuando cambio `pct_aviso` a NULL, entonces el salón deja de generar alertas aunque su ocupación sea 95 %.
- Dado un intento de configuración de umbral, cuando el valor está fuera del rango permitido, por ejemplo menor o igual a 0 o mayor que 100, entonces la operación es rechazada.

Estimación: 2 horas ideales\
Valor: Alto \
Riesgo: bajo

---
### H6 · Consultar alertas con brecha
**Historia:**
Como **Administrador de Salón**, quiero **consultar las alertas de aforo con su brecha**, para **identificar únicamente los salones que superaron el porcentaje de aviso.**

**Criterios de aceptación:**
- Dado el dataset dorado, donde Salón A tiene pct 90 y `pct_aviso` 80, cuando consulto `v_alerta_aforo`, entonces Salón A aparece con brecha 10.
- Dado el dataset dorado, donde Salón B tiene pct 80 y `pct_aviso` 80, cuando consulto `v_alerta_aforo`, entonces Salón B no aparece porque la igualdad no alerta.
- Dado el dataset dorado, donde Salón C tiene pct 95 y `pct_aviso` NULL, cuando consulto `v_alerta_aforo`, entonces Salón C no aparece porque no tiene umbral configurado.

Estimación: 4 horas ideales\
Valor: Alto \
Riesgo: Medio

---
### H7 · Panel ordenado por brecha descendente
**Historia:**
Como **Administrador de Salón**, quiero **ver un panel ordenado por brecha descendente**, para **priorizar la atención del salón más excedido respecto a su umbral.**

**Criterios de aceptación:**
- Dado que existen dos salones en alerta, uno con brecha 25 y otro con brecha 10, cuando abro el panel, entonces el salón con brecha 25 aparece antes que el salón con brecha 10.
- Dado el dataset dorado, donde Salón B está en igualdad y Salón C tiene umbral NULL, cuando abro el panel, entonces ninguno de los dos aparece en la lista de alertas.
- Dado que ningún salón supera su umbral, cuando abro el panel, entonces el panel no muestra filas de alerta.

Estimación: 3 horas ideales\
Valor: Alto \
Riesgo: Bajo

---
### H8 · Resumen que responde a la pregunta base
**Historia:**
Como **Administrador de Salón o Gerente**, quiero **ver un resumen con el número de salones en alerta y la brecha total**, para **responder rápidamente si hoy existe necesidad de control de acceso.**

**Criterios de aceptación:**
- Dado el dataset dorado, donde Salón A está en alerta con brecha 10, Salón B no alerta por igualdad y Salón C no alerta por umbral NULL, cuando consulto el resumen, entonces el número de salones en alerta es 1 y la brecha total es 10.
- Dado que ningún salón está en alerta, cuando consulto el resumen, entonces el número de salones en alerta es 0 y la brecha total es 0.
- Dado que hay varios salones en alerta, cuando consulto el resumen, entonces la brecha total es la suma exclusiva de las brechas de los salones que sí están en alerta.

Estimación: 2 horas ideales\
Valor: Alto \
Riesgo: Bajo

---

## Evidencia actual (BD + API + frontend con Docker)

Trazabilidad historia → script SQL → endpoint → componente de UI.
La verificación SQL (`db/tests/verificacion.sql`, casos 1–14) y la
checklist manual de la guía 3 §13 ejercitan cada fila.

| Historia | Script / vista | Endpoint | Componente UI |
| --- | --- | --- | --- |
| H1 Registrar salón | `01_schema.sql` (`UNIQUE`, `CHECK capacidad>0`) | `POST /salones` (409 duplicado) | `CrearSalonForm` |
| H2 Ingreso | `02_trigger.sql` (`fn_validar_acceso`) | `POST /accesos` (`tipo: ingreso`, 409) | `AccesoForm` |
| H3 Salida | `02_trigger.sql` (rechazo salida > ocupación) | `POST /accesos` (`tipo: salida`, 409) | `AccesoForm` |
| H4 Saldo derivado | `03_views.sql` → `v_ocupacion` | `GET /salones`, `GET /salones/{id}/ocupacion` | `SalonCard`, `SalonDetalle` |
| H5 Umbral | UPDATE `pct_aviso` + CHECK de rango/`NULL` | `PATCH /salones/{id}/aviso` | `CambiarAvisoForm` (en `SalonDetalle`) |
| H6 Alertas con brecha | `v_alerta_aforo` | `GET /alertas-aforo` | `PanelAlertas` (total) |
| H7 Panel ordenado | `v_panel_aforo` (`ORDER BY brecha DESC`) | `GET /panel-aforo` | `PanelAlertas` (lista) |
| H8 Resumen | `v_resumen_aforo` | `GET /resumen-aforo` | `ResumenCards` |
| Infraestructura | — | `GET /salud`, `GET /` (índice) | `SaludBadge`, pie de diagnóstico |

Regla transversal: la UI no recalcula ocupación ni alertas; las vistas
SQL y el trigger son la fuente de verdad (RN-01…RN-05).
