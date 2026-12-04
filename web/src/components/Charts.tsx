import { pct, pctP, num, signed } from '../lib/format';

const BLUE = '#2b2d5e', RED = '#b4466b', GREEN = '#2f7a5f', GRAY = '#8f8b94';

/** Barre empilée P(maligne) / P(bénigne). */
export function ProbabilityBar({ pMaligne }: { pMaligne: number }) {
  const pB = 1 - pMaligne;
  return (
    <figure style={{ margin: 0 }}>
      <div className="prob-bar" role="img" aria-label={`Probabilité maligne ${pct(pMaligne)}, probabilité bénigne ${pct(pB)}`}>
        <div style={{ width: `${pMaligne * 100}%`, background: RED }} />
        <div style={{ width: `${pB * 100}%`, background: GREEN }} />
      </div>
      <div className="legend-row">
        <span><span className="legend-dot" style={{ background: RED }} />Maligne : <strong className="tabular" style={{ color: 'var(--ink)' }}>{pctP(pMaligne)}</strong></span>
        <span><span className="legend-dot" style={{ background: GREEN }} />Bénigne : <strong className="tabular" style={{ color: 'var(--ink)' }}>{pctP(pB)}</strong></span>
      </div>
    </figure>
  );
}

/** Deux barres horizontales comparant les probabilités estimées. */
export function ProbabilityBars({ pMaligne }: { pMaligne: number }) {
  const rows = [{ label: 'Maligne', v: pMaligne, c: RED }, { label: 'Bénigne', v: 1 - pMaligne, c: GREEN }];
  return (
    <div role="img" aria-label={`Répartition des probabilités : maligne ${pct(pMaligne)}, bénigne ${pct(1 - pMaligne)}`}>
      {rows.map((r) => (
        <div key={r.label} style={{ display: 'grid', gridTemplateColumns: '78px 1fr 76px', alignItems: 'center', gap: 12, marginBottom: 10 }}>
          <span style={{ fontSize: '.9rem', color: 'var(--ink)', fontWeight: 550 }}>{r.label}</span>
          <div style={{ height: 22, background: 'var(--bg-alt2)', borderRadius: 2 }}>
            <div style={{ width: `${Math.max(r.v * 100, 0.4)}%`, height: '100%', background: r.c, borderRadius: 2 }} />
          </div>
          <span className="tabular" style={{ textAlign: 'right', fontWeight: 600, color: 'var(--ink)', whiteSpace: 'nowrap' }}>{pctP(r.v)}</span>
        </div>
      ))}
    </div>
  );
}

export interface ContribItem { label: string; value: number; detail?: string; }

/** Graphique horizontal de contributions signées (SHAP ou LIME). */
export function ContributionChart({ items, unit = 'points de probabilité', ariaLabel, valueFmt }: {
  items: ContribItem[]; unit?: string; ariaLabel: string; valueFmt?: (v: number) => string;
}) {
  const fmt = valueFmt ?? ((v: number) => signed(v * 100, 1));
  const max = Math.max(...items.map((i) => Math.abs(i.value)), 1e-9);
  return (
    <figure className="contrib">
      <div className="contrib-axis" aria-hidden="true">
        <div />
        <div><span className="l">← vers « bénigne »</span><span className="r">vers « maligne » →</span></div>
        <div />
      </div>
      <ul role="list" aria-label={ariaLabel} style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {items.map((it, i) => {
          const w = `${(Math.abs(it.value) / max) * 100}%`;
          const pos = it.value >= 0;
          return (
            <li key={i} className="contrib-row" title={it.detail ? `${it.label} (${it.detail})` : it.label}>
              <span className="contrib-label">{it.label}{it.detail && <span className="sr-only"> ({it.detail})</span>}</span>
              <span className="contrib-track" aria-hidden="true">
                <div>{!pos && <span className="contrib-bar" style={{ right: 0, width: w, background: GREEN }} />}</div>
                <div>{pos && <span className="contrib-bar" style={{ left: 0, width: w, background: RED }} />}</div>
              </span>
              <span className="contrib-val">{fmt(it.value)}<span className="sr-only"> {unit}, {pos ? 'vers la classe maligne' : 'vers la classe bénigne'}</span></span>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}

/** Liste de barres horizontales simples (valeurs positives). */
export function HBarList({ items, max, color = BLUE, format = (v: number) => num(v, 3), ariaLabel }: {
  items: { label: string; value: number; note?: string }[]; max?: number; color?: string; format?: (v: number) => string; ariaLabel: string;
}) {
  const m = max ?? Math.max(...items.map((i) => i.value));
  return (
    <ul role="list" aria-label={ariaLabel} style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {items.map((it) => (
        <li key={it.label} style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: '.875rem', marginBottom: 4 }}>
            <span style={{ color: 'var(--ink)' }}>{it.label}</span>
            <span className="tabular" style={{ fontWeight: 600, color: 'var(--ink)' }}>{format(it.value)}</span>
          </div>
          <div style={{ height: 8, background: 'var(--bg-alt2)', borderRadius: 2 }}>
            <div style={{ width: `${(it.value / m) * 100}%`, height: '100%', background: color, borderRadius: 2 }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Matrice de confusion 2×2 (lignes = classe réelle). Ordre : maligne, bénigne. */
export function ConfusionMatrix({ cm }: { cm: number[][] }) {
  const labels = ['Maligne', 'Bénigne'];
  const total = cm.flat().reduce((a, b) => a + b, 0);
  return (
    <div className="table-wrap" style={{ maxWidth: 440 }}>
      <table>
        <caption>Matrice de confusion (jeu de test, {total} observations)</caption>
        <thead>
          <tr><th scope="col">Classe réelle ↓ / prédite →</th>{labels.map((l) => <th key={l} scope="col" className="num">{l}</th>)}</tr>
        </thead>
        <tbody>
          {cm.map((row, i) => (
            <tr key={i}>
              <th scope="row">{labels[i]}</th>
              {row.map((v, j) => (
                <td key={j} className="num" style={{ background: i === j ? 'var(--green-soft)' : v > 0 ? 'var(--red-soft)' : undefined, fontWeight: 650, fontSize: '1.05rem' }}>
                  {v}
                  <span className="sr-only">{i === j ? ' (correct)' : ' (erreur)'}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Courbe ROC (classe positive : maligne). */
export function RocChart({ series }: { series: { name: string; points: number[][]; auc: number; color: string; dash?: string }[] }) {
  const S = 260, pad = 40;
  const x = (v: number) => pad + v * S, y = (v: number) => pad / 2 + (1 - v) * S;
  return (
    <figure style={{ margin: 0 }}>
      <svg viewBox={`0 0 ${S + pad + 16} ${S + pad + 16}`} style={{ width: '100%', maxWidth: 380, height: 'auto', display: 'block' }} role="img"
        aria-label={`Courbes ROC : ${series.map((s) => `${s.name}, AUC ${num(s.auc, 3)}`).join(' ; ')}`}>
        {[0, .25, .5, .75, 1].map((t) => (
          <g key={t}>
            <line x1={x(0)} x2={x(1)} y1={y(t)} y2={y(t)} stroke="#ebe7e2" />
            <line x1={x(t)} x2={x(t)} y1={y(0)} y2={y(1)} stroke="#ebe7e2" />
            <text x={x(0) - 6} y={y(t) + 4} fontSize="10" textAnchor="end" fill={GRAY}>{num(t, 2)}</text>
            <text x={x(t)} y={y(0) + 14} fontSize="10" textAnchor="middle" fill={GRAY}>{num(t, 2)}</text>
          </g>
        ))}
        <line x1={x(0)} y1={y(0)} x2={x(1)} y2={y(1)} stroke={GRAY} strokeDasharray="4 4" />
        {series.map((s) => (
          <polyline key={s.name} fill="none" stroke={s.color} strokeWidth="2" strokeDasharray={s.dash}
            points={s.points.map((p) => `${x(p[0])},${y(p[1])}`).join(' ')} />
        ))}
        <rect x={x(0)} y={y(1)} width={S} height={S} fill="none" stroke="#d6d0c9" />
        <text x={x(.5)} y={S + pad + 12} fontSize="11" textAnchor="middle" fill="#66636e">Taux de faux positifs</text>
        <text transform={`translate(10 ${y(.5)}) rotate(-90)`} fontSize="11" textAnchor="middle" fill="#66636e">Taux de vrais positifs</text>
      </svg>
      <div className="legend-row">
        {series.map((s) => <span key={s.name}><span className="legend-dot" style={{ background: s.color }} />{s.name} (AUC {num(s.auc, 3)})</span>)}
      </div>
    </figure>
  );
}

/** Histogramme superposé par classe. */
export function Histogram({ edges, a, b, labelA, labelB, ariaLabel }: {
  edges: number[]; a: number[]; b: number[]; labelA: string; labelB: string; ariaLabel: string;
}) {
  const W = 560, H = 220, pl = 36, pb = 28;
  const n = a.length, max = Math.max(...a, ...b);
  const bw = (W - pl) / n;
  const yy = (v: number) => (H - pb) - (v / max) * (H - pb - 8);
  return (
    <figure style={{ margin: 0 }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label={ariaLabel}>
        {[0, .5, 1].map((t) => (
          <g key={t}>
            <line x1={pl} x2={W} y1={yy(max * t)} y2={yy(max * t)} stroke="#ebe7e2" />
            <text x={pl - 6} y={yy(max * t) + 4} fontSize="10" textAnchor="end" fill={GRAY}>{Math.round(max * t)}</text>
          </g>
        ))}
        {a.map((v, i) => <rect key={'a' + i} x={pl + i * bw + 1} y={yy(v)} width={bw - 2} height={H - pb - yy(v)} fill={RED} opacity=".55" />)}
        {b.map((v, i) => <rect key={'b' + i} x={pl + i * bw + 1} y={yy(v)} width={bw - 2} height={H - pb - yy(v)} fill={GREEN} opacity=".55" />)}
        <line x1={pl} x2={W} y1={H - pb} y2={H - pb} stroke="#55525c" />
        {[0, Math.floor(n / 2), n].map((i) => (
          <text key={i} x={pl + i * bw} y={H - 10} fontSize="10" textAnchor={i === 0 ? 'start' : i === n ? 'end' : 'middle'} fill={GRAY}>{num(edges[i], edges[i] >= 100 ? 0 : edges[i] >= 1 ? 2 : 3)}</text>
        ))}
      </svg>
      <div className="legend-row">
        <span><span className="legend-dot" style={{ background: RED, opacity: .55 }} />{labelA}</span>
        <span><span className="legend-dot" style={{ background: GREEN, opacity: .55 }} />{labelB}</span>
        <span>Nombre d’observations par intervalle</span>
      </div>
    </figure>
  );
}
