import { ArrowRight, Package, PackageOpen, Users, ShieldCheck, UserRound, ChartNoAxesCombined, ImageOff, Star, CircleCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { Card } from "../ui/card.tsx";
import { Skeleton } from "../ui/skeleton.tsx";
import { badgeVariants } from "../ui/badge.tsx";
import { cn } from "../../lib/utils";

export function PageHeader({ title, description, children, badge }) {
  return <div className="page-heading mb-6 flex flex-wrap items-center justify-between gap-4">
    <div className="min-w-0"><div className="page-heading__title-row flex flex-wrap items-center gap-3"><h1 className="text-2xl font-semibold tracking-tight">{title}</h1>{badge}</div>{description && <p className="text-muted-foreground mt-1 text-sm">{description}</p>}</div>
    {children && <div className="page-actions flex flex-wrap items-center gap-3">{children}</div>}
  </div>;
}

const statIcons = { products: Package, team: Users, users: Users, security: ShieldCheck, sellers: UserRound, published: CircleCheck, "missing-image": ImageOff, featured: Star };

export function StatCard({ label, value, icon = "metrics", detail, to, linkLabel = "Ver detalle" }) {
  const Icon = statIcons[icon] || ChartNoAxesCombined;
  return <Card className="stat-card gap-0 p-6">
    <div className="stat-card__body">
      <div className="mb-4 flex items-center justify-between gap-3"><span className="stat-card__label text-sm font-medium">{label}</span><Icon className="text-muted-foreground size-4" aria-hidden="true" /></div>
      <strong className="stat-card__value block text-3xl font-semibold tracking-tight tabular-nums">{value}</strong>
      {detail && <span className="stat-card__note text-muted-foreground mt-2 block text-sm">{detail}</span>}
      {to && <Link className="stat-card__link mt-3 inline-flex items-center gap-1.5 text-sm font-medium hover:underline" to={to}>{linkLabel}<ArrowRight size={14} aria-hidden="true" /></Link>}
    </div>
  </Card>;
}

export function EmptyState({ title = "Todavía no hay registros", description = "Los registros aparecerán aquí cuando estén disponibles.", action, to }) {
  return <div className="empty-state col-span-full flex min-h-56 flex-col items-center justify-center gap-3 p-8 text-center">
    <PackageOpen className="text-muted-foreground size-8" aria-hidden="true" />
    <h3 className="text-base font-medium">{title}</h3><p className="text-muted-foreground max-w-md text-sm leading-relaxed">{description}</p>
    {to && <Link className="sys-button mt-1 inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/80" to={to}>{action}<ArrowRight size={16} aria-hidden="true" /></Link>}
  </div>;
}

export function LoadingSkeleton({ rows = 4 }) {
  return <div className="loading-skeleton flex flex-col gap-3 p-6" role="status" aria-label="Cargando información">{Array.from({ length: rows }, (_, index) => <Skeleton className="h-12 w-full" key={index} />)}<span className="sr-only">Cargando información</span></div>;
}

export function StatusBadge({ children, tone = "neutral" }) {
  return <span className={cn(badgeVariants({ variant: "secondary" }), "status-badge", tone === "success" ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" : tone === "danger" ? "bg-destructive/10 text-destructive" : "bg-muted text-foreground")}><span className="size-1.5 rounded-full bg-current" aria-hidden="true" />{children}</span>;
}
