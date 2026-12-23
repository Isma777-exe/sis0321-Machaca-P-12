BEGIN;

CREATE OR REPLACE VIEW v_ocupacion AS
WITH saldo AS (
    SELECT salon_id,
           COALESCE(SUM(cantidad) FILTER (WHERE tipo = 'INGRESO'), 0) AS ingresos,
           COALESCE(SUM(cantidad) FILTER (WHERE tipo = 'SALIDA'), 0) AS salidas
    FROM acceso
    GROUP BY salon_id
)
SELECT s.id AS salon_id,
       s.nombre,
       s.capacidad,
       COALESCE(x.ingresos, 0)::integer AS ingresos,
       COALESCE(x.salidas, 0)::integer AS salidas,
       (COALESCE(x.ingresos, 0) - COALESCE(x.salidas, 0))::integer AS ocupacion,
       ROUND((COALESCE(x.ingresos, 0) - COALESCE(x.salidas, 0))::numeric * 100 / s.capacidad, 2) AS pct,
       (s.capacidad - (COALESCE(x.ingresos, 0) - COALESCE(x.salidas, 0)))::integer AS cupo,
       s.pct_aviso AS pct_aviso
FROM salon s
LEFT JOIN saldo x ON x.salon_id = s.id;

CREATE OR REPLACE VIEW v_alerta_aforo AS
SELECT o.salon_id,
       o.nombre,
       o.capacidad,
       o.ocupacion,
       o.pct,
       s.pct_aviso,
       ROUND(o.pct - s.pct_aviso, 2) AS brecha
FROM v_ocupacion o
JOIN salon s ON s.id = o.salon_id
WHERE s.pct_aviso IS NOT NULL      -- RN-05: sin umbral no hay alerta
  AND o.pct > s.pct_aviso;         -- RN-04: alerta estricta (la igualdad no alerta)

CREATE OR REPLACE VIEW v_panel_aforo AS
SELECT *
FROM v_alerta_aforo
ORDER BY brecha DESC;

CREATE OR REPLACE VIEW v_resumen_aforo AS
SELECT COUNT(*) AS salones_en_alerta,
       COALESCE(SUM(brecha), 0) AS brecha_total
FROM v_alerta_aforo;

COMMIT;
