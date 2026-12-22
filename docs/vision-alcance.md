# Vision, pregunta base y decisiones

| Enunciado | Descripcion |
| --- | --- |
| **Problema:** | La saturacion de un salon de eventos provoca congestionamiento e incomodidad en los invitados. |
| **Beneficiario:** | Administrador de salon y Gerente / Salon de Eventos |
| **Pregunta base:** | ¿Qué salones requieren HOY control de acceso por proximidad al aforo? |
| **Product Goal:** | El administrador puede saber que salones alcanzan la saturacion de invitados, usando los datos del umbral de aforo por salon. El gerente puede gestionar la ampliacion, subdivision o reprogramacion con los datos semanales. |
| **Decisiones que apoya:** | [Matriz de decision](./dss/matriz-decision-indicador.md) |
|**Stack:** | BD relacional PostgreSQL 18 + ASP.NET Core (.NET 10) + frontend React 19/Vite/Tailwind servido por Nginx (Docker Compose: db, api, web) |

----

**Fuera de alcance:** 
- Inclusion de un guardia de seguridad para el aforo en tiempo real 
- Resumen de cierre por salon por numero de entradas y salidas.
- Autenticacion JWT
- Suite automatizada de frontend
- Proxy inversio Nginx
- React Router