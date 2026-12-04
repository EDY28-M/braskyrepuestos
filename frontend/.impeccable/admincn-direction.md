# BRAKSY admin — reference contract

User request: continue interrupted migration and reproduce `/root/proyectos/ahu` faithfully, including charts, layout, tables, forms and login, with a lightweight stack. This concrete reference replaces previous navy/Manrope design directions.

Mode: Operate. React19/Vite static frontend; preserve Brasky roles, authentication, routes, catalogue data, CRUD, importing/exporting, search and public site. Reference source is read-only. No made-up revenue, sales, growth or account identities.

Visual authority: ahu AdminCN components/ui, layout/Sidebar, Header, auth/login and forgot/reset pages, dashboard/ecommerce, dashboard/sales, reference-widgets, charts/chart-sales-metrics.tsx. Local UI TSX are ported directly; Next APIs map to React Router. Geist Sans/Mono locally hosted, neutral white/black surfaces, fine borders/rings, same rounded cards and native Base UI interactions. Teal bar/area charts and neutral publication donut use actual catalogue data.

First viewport: same sidebar/header geometry and compact controls as AdminCN, four real statistic cards then category bars with publication donut, followed by dated activity and recent products. Login uses the same centered card and geometric SVG backdrop as ahu, with actual username/password authentication. Responsive sidebar drawer, real filters/search/profile/theme/display preferences.

Acceptance: desktop1440 and mobile390/320 without document overflow; tables may scroll within containers. Working authentication/recovery, editor/save/import/export and seller restrictions. WCAG scans of inspected states. Public route tokens and fonts unchanged after SPA transition. Fonts and charts load only when needed; a single Tailwind compilation prevents theme collisions.

Quality bar: source-reference fidelity takes priority over default generic design prescriptions; preserve the identity chosen by the user. Read `/root/.agents/skills/impeccable/reference/craft-floor.md` for mechanics.
