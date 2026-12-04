import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Play, RotateCcw, Lightbulb, ArrowRight, Upload, Download, FileSpreadsheet, MousePointerClick } from 'lucide-react';
import project from '../data/project.json';
import { PageHead, Notice, Disclosure, Tabs, ClassBadge, Spinner } from '../components/ui';
import { ProbabilitiesBlock, resultSentence, confidenceLabel } from '../components/ResultPanel';
import { FEATURE_INFO, GROUPS } from '../content/features';
import { EXAMPLES, Source, useApp } from '../state';
import { FEATURES, predict } from '../lib/model';
import { parseCsv, toCsv, download } from '../lib/csv';
import { pctP, pct, smart } from '../lib/format';

const RANGES = (project as any).eda.features as { min: number; max: number }[];

export default function PredictionPage() {
  const [params, setParams] = useSearchParams();
  const mode = params.get('mode') === 'csv' ? 'csv' : 'single';
  return (
    <>
      <PageHead crumbs={[{ label: 'Faire une analyse' }]} eyebrow="Démonstration" title="Faire une analyse"
        lead="Choisissez un cas, lancez l’analyse et découvrez le résultat. Tout se passe sur votre appareil : aucune donnée n’est envoyée ni conservée." />
      <section className="section" style={{ paddingTop: 40 }}>
        <div className="container">
          <Tabs label="Mode d’analyse" value={mode}
            onChange={(v) => setParams(v === 'csv' ? { mode: 'csv' } : {}, { replace: true })}
            tabs={[
              { id: 'single', label: <><MousePointerClick size={18} aria-hidden="true" /> Analyser un cas</> },
              { id: 'csv', label: <><FileSpreadsheet size={18} aria-hidden="true" /> Analyser plusieurs cas</> },
            ]} />
          <div role="tabpanel" id={`panel-${mode}`} aria-labelledby={`tab-${mode}`}>
            {mode === 'single' ? <Single /> : <Batch />}
          </div>
        </div>
      </section>
    </>
  );
}

const toStr = (v: number[]) => v.map((x) => String(x));

function Single() {
  const { analysis, runAnalysis } = useApp();
  const navigate = useNavigate();
  const [source, setSource] = useState<Source>(analysis?.source ?? 'benigne');
  const [vals, setVals] = useState<string[]>(() => toStr(analysis?.values ?? EXAMPLES.benigne.values));
  const [showResult, setShowResult] = useState<boolean>(!!analysis);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<number, string>>({});
  const [formError, setFormError] = useState('');
  const resultRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const [paramsOpenKey, setParamsOpenKey] = useState(0);

  const choose = (s: Source) => {
    setSource(s);
    if (s !== 'custom') setVals(toStr(EXAMPLES[s].values));
    else setParamsOpenKey((k) => k + 1);
    setErrors({}); setFormError(''); setShowResult(false);
  };

  const outOfRange = useMemo(() => vals.map((v, i) => {
    const n = Number(v.replace(',', '.'));
    return Number.isFinite(n) && (n < RANGES[i].min || n > RANGES[i].max);
  }), [vals]);

  const run = () => {
    const errs: Record<number, string> = {};
    const nums = vals.map((v, i) => {
      const n = Number(v.trim().replace(',', '.'));
      if (v.trim() === '' || !Number.isFinite(n)) errs[i] = 'Saisissez une valeur numérique.';
      else if (n < 0) errs[i] = 'La valeur doit être positive ou nulle.';
      return n;
    });
    setErrors(errs);
    if (Object.keys(errs).length) {
      setFormError(`${Object.keys(errs).length} paramètre(s) à corriger avant de lancer la prédiction.`);
      setParamsOpenKey((k) => k + 1);
      setShowResult(false);
      return;
    }
    setFormError('');
    setLoading(true);
    setShowResult(false);
    window.setTimeout(() => {
      try {
        runAnalysis(nums, source);
        setShowResult(true);
        setTimeout(() => resultRef.current?.focus(), 30);
      } catch {
        setFormError('Une erreur inattendue est survenue pendant le calcul. Rechargez la page puis réessayez.');
      } finally { setLoading(false); }
    }, 350);
  };

  const reset = () => {
    setShowResult(false);
    choose(source === 'benigne' ? 'maligne' : 'benigne');
    topRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const p = showResult && analysis ? analysis.prediction : null;
  const ex = source !== 'custom' ? EXAMPLES[source] : null;
  const step = p ? 3 : loading ? 2 : 1;
  const nOut = outOfRange.filter(Boolean).length;

  return (
    <div ref={topRef} style={{ scrollMarginTop: 24 }}>
      <ol className="stepper" aria-label="Progression">
        {['Choisir un cas', 'Lancer l’analyse', 'Lire le résultat'].map((l, i) => {
          const n = i + 1;
          const cls = n < step ? 'done' : n === step ? 'current' : '';
          return <li key={l} className={cls} aria-current={n === step ? 'step' : undefined}><span className="dot">{n}</span><span className="label">{l}</span></li>;
        })}
      </ol>

      <div className="stack">
        <section className="card" aria-labelledby="etape1">
          <span className="eyebrow">Étape 1 sur 3</span>
          <fieldset className="fieldset">
            <legend className="legend" id="etape1"><h2 style={{ fontSize: '1.3rem', margin: 0 }}>Choisir un cas</h2></legend>
            <p className="muted small" style={{ marginTop: 4 }}>Les exemples sont des cas réels, publics et anonymisés, que l’outil n’a jamais rencontrés pendant son apprentissage.</p>
            <div className="radio-cards">
              {([
                ['benigne', 'Exemple de classe bénigne', 'Cas réel anonymisé, tumeur bénigne'],
                ['maligne', 'Exemple de classe maligne', 'Cas réel anonymisé, tumeur maligne'],
                ['custom', 'Données personnalisées', 'Ajuster vous-même les mesures'],
              ] as [Source, string, string][]).map(([id, t, s]) => (
                <label key={id} className={`radio-card${source === id ? ' checked' : ''}`}>
                  <input type="radio" name="source" value={id} checked={source === id} onChange={() => choose(id)} />
                  <span><strong>{t}</strong><span>{s}</span></span>
                </label>
              ))}
            </div>
          </fieldset>
          <div style={{ marginTop: 24 }}>
            <ParamsEditor key={paramsOpenKey} defaultOpen={paramsOpenKey > 0} vals={vals} errors={errors} outOfRange={outOfRange}
              onChange={(i, v) => {
                const n = vals.slice(); n[i] = v; setVals(n);
                if (source !== 'custom') setSource('custom');
                if (errors[i]) { const e = { ...errors }; delete e[i]; setErrors(e); }
                setShowResult(false);
              }}
              onReset={() => choose(source === 'custom' ? 'benigne' : source)} />
          </div>
        </section>

        <section className="card" aria-labelledby="etape2">
          <span className="eyebrow">Étape 2 sur 3</span>
          <h2 id="etape2" style={{ fontSize: '1.3rem' }}>Lancer l’analyse</h2>
          <p className="muted small">Données sélectionnées : <strong style={{ color: 'var(--ink)' }}>
            {source === 'custom' ? 'données personnalisées' : source === 'benigne' ? 'exemple de classe bénigne' : 'exemple de classe maligne'}</strong>.</p>
          {nOut > 0 && !formError && (
            <div style={{ marginBottom: 16 }}>
              <Notice tone="warning" title="Valeurs inhabituelles">
                <p>{nOut} mesure(s) sortent des valeurs habituellement observées. L’analyse reste possible, mais le résultat sera moins fiable.</p>
              </Notice>
            </div>
          )}
          {formError && <div style={{ marginBottom: 16 }}><Notice tone="error" title="Le formulaire contient des erreurs" role="alert"><p>{formError}</p></Notice></div>}
          <button type="button" className="btn btn--primary" onClick={run} disabled={loading} aria-busy={loading}>
            {loading ? <Spinner label="Analyse en cours…" /> : <><Play size={18} aria-hidden="true" /> Lancer la prédiction</>}
          </button>
        </section>

        <section className="card card--accent" aria-labelledby="etape3" ref={resultRef} tabIndex={-1} style={{ outline: 'none' }}>
          <span className="eyebrow">Étape 3 sur 3</span>
          <h2 id="etape3" style={{ fontSize: '1.3rem' }}>Consulter les résultats</h2>
          {!p && !loading && <p className="muted" style={{ marginBottom: 0 }}>Le résultat s’affichera ici après le lancement de la prédiction.</p>}
          {loading && <div className="loading-box"><Spinner label="Calcul de la prédiction…" /></div>}
          {p && (
            <div className="stack" aria-live="polite">
              <div className="result-head">
                <div>
                  <div className="small muted">Résultat de l’analyse</div>
                  <p className={`result-class ${p.classe}`}>Profil {p.classe === 'maligne' ? 'malin' : 'bénin'}</p>
                  <span className="badge badge--neutral" style={{ marginTop: 8 }}>{confidenceLabel(p)}</span>
                </div>
                {ex && (
                  <dl className="kv" style={{ background: 'var(--bg-alt)', padding: '12px 16px', border: '1px solid var(--line)', borderRadius: 4 }}>
                    <dt>Diagnostic réel du cas</dt><dd><ClassBadge classe={ex.trueClass} /></dd>
                  </dl>
                )}
              </div>
              <div className="split">
                <ProbabilitiesBlock p={p} />
                <div>
                  <h3 style={{ fontSize: '1rem' }}>Ce que signifie ce résultat</h3>
                  <p style={{ fontSize: '.95rem' }}>{resultSentence(p)}</p>
                </div>
              </div>
              <Notice tone="warning" title="Ceci n’est pas un diagnostic">
                <p>Ce résultat est une estimation pédagogique produite par une intelligence artificielle. Seul un professionnel de santé peut poser un diagnostic.</p>
              </Notice>
              <div className="btn-row">
                <button type="button" className="btn btn--primary" onClick={() => navigate('/explicabilite')}>
                  <Lightbulb size={18} aria-hidden="true" /> Comprendre cette prédiction
                </button>
                <button type="button" className="btn btn--secondary" onClick={reset}><RotateCcw size={18} aria-hidden="true" /> Tester un autre exemple</button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function ParamsEditor({ vals, errors, outOfRange, onChange, onReset, defaultOpen }: {
  vals: string[]; errors: Record<number, string>; outOfRange: boolean[]; onChange: (i: number, v: string) => void; onReset: () => void; defaultOpen: boolean;
}) {
  return (
    <Disclosure title="Consulter et modifier les paramètres (30 mesures)" defaultOpen={defaultOpen}>
      <p className="small muted">
        Chaque mesure décrit le noyau des cellules observées au microscope. Elle est donnée sous trois formes :
        valeur moyenne, variabilité et valeur la plus élevée. Les intervalles indiqués correspondent aux cas étudiés.
      </p>
      {GROUPS.map((g, gi) => (
        <div key={g.key}>
          <div className="group-title"><h4>{g.label}</h4><span>{g.description}</span></div>
          <div className="field-grid" style={{ marginTop: 16 }}>
            {FEATURE_INFO.slice(gi * 10, gi * 10 + 10).map((f) => {
              const id = `f-${f.index}`;
              return (
                <div className="field" key={f.index}>
                  <label htmlFor={id}>{f.base.label}</label>
                  <span className="hint" id={`${id}-h`}>{f.base.description} Intervalle : {smart(RANGES[f.index].min)} – {smart(RANGES[f.index].max)}.</span>
                  <input id={id} className="input" inputMode="decimal" value={vals[f.index]}
                    aria-invalid={!!errors[f.index]} aria-describedby={`${id}-h${errors[f.index] ? ` ${id}-e` : ''}`}
                    onChange={(e) => onChange(f.index, e.target.value)} />
                  {errors[f.index] && <div className="field-error" id={`${id}-e`}>{errors[f.index]}</div>}
                  {!errors[f.index] && outOfRange[f.index] && <div className="field-error" style={{ color: 'var(--amber)' }}>Valeur inhabituelle.</div>}
                </div>
              );
            })}
          </div>
        </div>
      ))}
      <div style={{ marginTop: 24 }}>
        <button type="button" className="btn btn--secondary btn--sm" onClick={onReset}><RotateCcw size={16} aria-hidden="true" /> Rétablir les valeurs de l’exemple</button>
      </div>
    </Disclosure>
  );
}

/* ---------- Analyse multiple ---------- */
interface BatchRow { id: string; values: number[]; pM: number; classe: 'maligne' | 'benigne'; truth?: 'maligne' | 'benigne'; }

function sampleCsv(): string {
  const rows = (project as any).batchSample as { id: string; label: string; values: number[] }[];
  return toCsv(['id', ...FEATURES, 'diagnostic_reel'], rows.map((r) => [r.id, ...r.values, r.label]));
}

function Batch() {
  const [file, setFile] = useState<File | null>(null);
  const [drag, setDrag] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [warnings, setWarnings] = useState<string[]>([]);
  const [rows, setRows] = useState<BatchRow[] | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const resRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (rows) resRef.current?.focus(); }, [rows]);

  const analyse = async () => {
    if (!file) { setError('Sélectionnez d’abord un fichier CSV.'); return; }
    setLoading(true); setError(''); setRows(null); setWarnings([]);
    try {
      if (file.size > 5_000_000) throw new Error('Le fichier dépasse 5 Mo.');
      const text = await file.text();
      const parsed = parseCsv(text);
      // Lecture éventuelle d'une colonne « diagnostic_reel » pour comparaison
      const lines = text.replace(/^﻿/, '').split(/\r?\n/).filter((l) => l.trim());
      const sep = (lines[0].match(/;/g)?.length ?? 0) > (lines[0].match(/,/g)?.length ?? 0) ? ';' : ',';
      const head = lines[0].split(sep).map((h) => h.trim().toLowerCase());
      const tcol = head.findIndex((h) => ['diagnostic_reel', 'diagnostic', 'diagnosis'].includes(h));
      await new Promise((r) => setTimeout(r, 250));
      const out = parsed.rows.map((r, i) => {
        const pr = predict(r.values);
        let truth: BatchRow['truth'];
        if (tcol >= 0) {
          const t = (lines[i + 1]?.split(sep)[tcol] ?? '').trim().toLowerCase();
          if (['m', 'maligne', 'malignant', '0'].includes(t)) truth = 'maligne';
          else if (['b', 'benigne', 'bénigne', 'benign', '1'].includes(t)) truth = 'benigne';
        }
        return { id: r.id, values: r.values, pM: pr.pMaligne, classe: pr.classe, truth };
      });
      setWarnings(parsed.warnings);
      setRows(out);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Le fichier n’a pas pu être lu.');
    } finally { setLoading(false); }
  };

  const exportResults = () => {
    if (!rows) return;
    const hasTruth = rows.some((r) => r.truth);
    download('oncopredict-resultats.csv', toCsv(
      ['id', 'classe_predite', 'probabilite_maligne', 'probabilite_benigne', ...(hasTruth ? ['classe_reelle'] : [])],
      rows.map((r) => [r.id, r.classe, r.pM.toFixed(4), (1 - r.pM).toFixed(4), ...(hasTruth ? [r.truth ?? ''] : [])]),
    ));
  };

  const nM = rows?.filter((r) => r.classe === 'maligne').length ?? 0;
  const withTruth = rows?.filter((r) => r.truth) ?? [];
  const correct = withTruth.filter((r) => r.truth === r.classe).length;

  return (
    <div className="stack">
      <section className="card" aria-labelledby="b1">
        <span className="eyebrow">Étape 1</span>
        <h2 id="b1" style={{ fontSize: '1.3rem' }}>Préparer le fichier</h2>
        <p className="muted">Le fichier contient une ligne par cas et les 30 mesures des cellules. Le plus simple est de partir du fichier d’exemple et d’y remplacer les valeurs.</p>
        <button type="button" className="btn btn--secondary" onClick={() => download('oncopredict-exemple.csv', sampleCsv())}>
          <Download size={18} aria-hidden="true" /> Télécharger le fichier CSV d’exemple
        </button>
        <p className="small muted" style={{ marginTop: 12, marginBottom: 0 }}>Le fichier d’exemple contient 25 cas réels, publics et anonymisés.</p>
      </section>

      <section className="card" aria-labelledby="b2">
        <span className="eyebrow">Étape 2</span>
        <h2 id="b2" style={{ fontSize: '1.3rem' }}>Importer et analyser</h2>
        <div className={`file-drop${drag ? ' drag' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files?.[0]; if (f) { setFile(f); setError(''); setRows(null); } }}>
          <Upload size={28} aria-hidden="true" style={{ color: 'var(--blue)' }} />
          <p style={{ margin: '8px 0 12px' }}>Glissez-déposez un fichier CSV ici, ou</p>
          <label className="btn btn--secondary btn--sm" htmlFor="csv-input" style={{ cursor: 'pointer' }}>Parcourir les fichiers</label>
          <input ref={inputRef} id="csv-input" type="file" accept=".csv,text/csv" className="sr-only"
            onChange={(e) => { setFile(e.target.files?.[0] ?? null); setError(''); setRows(null); }} />
          <p className="small muted" style={{ margin: '12px 0 0' }} aria-live="polite">
            {file ? <>Fichier sélectionné : <strong style={{ color: 'var(--ink)' }}>{file.name}</strong></> : 'Format accepté : fichier .csv, 5 Mo maximum.'}
          </p>
        </div>
        {error && <div style={{ marginTop: 16 }}><Notice tone="error" title="Analyse impossible" role="alert"><p>{error}</p></Notice></div>}
        <div style={{ marginTop: 20 }}>
          <button type="button" className="btn btn--primary" onClick={analyse} disabled={loading || !file}>
            {loading ? <Spinner label="Analyse en cours…" /> : <><Play size={18} aria-hidden="true" /> Lancer l’analyse</>}
          </button>
        </div>
      </section>

      {rows && (
        <section className="card card--accent" aria-labelledby="b3" ref={resRef} tabIndex={-1} style={{ outline: 'none' }}>
          <div className="card-head">
            <div><span className="eyebrow">Étape 3</span><h2 id="b3" style={{ fontSize: '1.3rem' }}>Résultats de l’analyse</h2></div>
            <button type="button" className="btn btn--secondary btn--sm" onClick={exportResults}><Download size={16} aria-hidden="true" /> Télécharger les résultats</button>
          </div>
          {warnings.map((w) => <div key={w} style={{ marginBottom: 12 }}><Notice tone="warning"><p>{w}</p></Notice></div>)}
          <div className="grid grid-4" style={{ marginBottom: 24 }}>
            <div className="stat"><div className="stat-value">{rows.length}</div><div className="stat-label">cas analysés</div></div>
            <div className="stat" style={{ borderLeftColor: 'var(--red)' }}><div className="stat-value">{nM}</div><div className="stat-label">profils malins</div></div>
            <div className="stat stat--green"><div className="stat-value">{rows.length - nM}</div><div className="stat-label">profils bénins</div></div>
            {withTruth.length > 0 && <div className="stat"><div className="stat-value">{correct}/{withTruth.length}</div><div className="stat-label">résultats conformes au diagnostic réel</div></div>}
          </div>
          <div className="table-wrap" style={{ maxHeight: 520, overflowY: 'auto' }}>
            <table>
              <caption className="sr-only">Résultat par cas</caption>
              <thead><tr>
                <th scope="col">Identifiant</th><th scope="col">Résultat</th>
                <th scope="col" className="num">P(maligne)</th><th scope="col" className="num">P(bénigne)</th>
                {withTruth.length > 0 && <th scope="col">Diagnostic réel</th>}
              </tr></thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    <th scope="row" style={{ fontWeight: 500 }}>{r.id}</th>
                    <td><ClassBadge classe={r.classe} /></td>
                    <td className="num">{pctP(r.pM)}</td><td className="num">{pctP(1 - r.pM)}</td>
                    {withTruth.length > 0 && <td>{r.truth ? <>{r.truth === 'maligne' ? 'Maligne' : 'Bénigne'}{r.truth !== r.classe && <span className="badge badge--neutral" style={{ marginLeft: 8 }}>écart</span>}</> : '—'}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="chart-note">Estimations pédagogiques, sans valeur de diagnostic. Pour comprendre un cas en détail, analysez-le seul puis ouvrez
            {' '}<Link to="/explicabilite">Comprendre le résultat <ArrowRight size={12} aria-hidden="true" /></Link>.</p>
        </section>
      )}
    </div>
  );
}
