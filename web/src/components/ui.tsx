import { ReactNode, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { Info, TriangleAlert, CircleX, CircleCheck, ChevronDown, ChevronRight } from 'lucide-react';

export function Breadcrumb({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav className="breadcrumb" aria-label="Fil d’Ariane">
      <ol>
        <li><Link to="/">Accueil</Link></li>
        {items.map((it, i) => (
          <li key={i}>
            <ChevronRight size={14} aria-hidden="true" />
            {it.to ? <Link to={it.to}>{it.label}</Link> : <span aria-current="page">{it.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHead({ crumbs, eyebrow, title, lead, children }: {
  crumbs: { label: string; to?: string }[]; eyebrow?: string; title: string; lead?: ReactNode; children?: ReactNode;
}) {
  return (
    <div className="section--alt" style={{ borderTop: 0 }}>
      <div className="container">
        <Breadcrumb items={crumbs} />
        <header className="page-head" style={{ borderBottom: 0 }}>
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h1>{title}</h1>
          {lead && <p className="lead">{lead}</p>}
          {children}
        </header>
      </div>
    </div>
  );
}

type Tone = 'info' | 'warning' | 'error' | 'success';
const ICONS = { info: Info, warning: TriangleAlert, error: CircleX, success: CircleCheck };
export function Notice({ tone = 'info', title, children, role }: { tone?: Tone; title?: string; children?: ReactNode; role?: string }) {
  const Icon = ICONS[tone];
  return (
    <div className={`notice notice--${tone}`} role={role}>
      <Icon size={20} aria-hidden="true" />
      <div>{title && <strong>{title}</strong>}{children}</div>
    </div>
  );
}

export function Disclosure({ title, children, defaultOpen = false, onToggle }: {
  title: ReactNode; children: ReactNode; defaultOpen?: boolean; onToggle?: (open: boolean) => void;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div className="disclosure">
      <button type="button" className="disclosure-btn" aria-expanded={open} aria-controls={id}
        onClick={() => { setOpen(!open); onToggle?.(!open); }}>
        <span>{title}</span>
        <ChevronDown className="chev" size={20} aria-hidden="true" style={{ transform: open ? 'rotate(180deg)' : undefined }} />
      </button>
      {open && <div className="disclosure-body" id={id}>{children}</div>}
    </div>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange, label }: {
  tabs: { id: T; label: ReactNode }[]; value: T; onChange: (v: T) => void; label: string;
}) {
  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {tabs.map((t) => (
        <button key={t.id} type="button" role="tab" id={`tab-${t.id}`} aria-selected={value === t.id}
          aria-controls={`panel-${t.id}`} className="tab" onClick={() => onChange(t.id)}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function ClassBadge({ classe }: { classe: 'maligne' | 'benigne' }) {
  return classe === 'maligne'
    ? <span className="badge badge--red">Maligne</span>
    : <span className="badge badge--green">Bénigne</span>;
}

export function Spinner({ label }: { label: string }) {
  return <span role="status" style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}><span className="spinner" aria-hidden="true" />{label}</span>;
}
