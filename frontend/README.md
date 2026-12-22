# Frontend — Control de aforo

React 19 + Vite + TypeScript + Tailwind CSS v4. La instalación completa
(Docker, cualquier equipo), el caso de uso y la arquitectura están en el
[`README.md` raíz](../README.md); aquí va solo el desarrollo local.

```bash
npm install
npm run dev      # http://localhost:5173 (HMR); la API debe responder en :8080
npm run build    # tsc + vite build → dist/ (lo sirve Nginx en Docker)
npm run lint
```

Estructura: `src/App.tsx` (estado global y carga), `src/api.ts` (cliente
de los 9 endpoints), `src/types.ts` (DTO), `src/ui.ts` (clases Tailwind
compartidas) y `src/components/` (tarjetas, panel, resumen, formularios
de creación/acceso/umbral y detalle). Sin variables `VITE_*` definidas se
usa `http://localhost:8080` por defecto.
