import { FEATURES } from './model';

export interface ParsedCsv { rows: { id: string; values: number[] }[]; warnings: string[]; }

function splitLine(line: string, sep: string): string[] {
  const out: string[] = []; let cur = ''; let q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') { if (q && line[i + 1] === '"') { cur += '"'; i++; } else q = !q; }
    else if (c === sep && !q) { out.push(cur); cur = ''; }
    else cur += c;
  }
  out.push(cur);
  return out.map((s) => s.trim());
}

/** Lit un CSV contenant les 30 mesures (en-têtes WDBC anglais, ou 30 premières colonnes numériques). */
export function parseCsv(text: string, maxRows = 1000): ParsedCsv {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/).filter((l) => l.trim() !== '');
  if (lines.length === 0) throw new Error('Le fichier est vide.');
  const sep = (lines[0].match(/;/g)?.length ?? 0) > (lines[0].match(/,/g)?.length ?? 0) ? ';' : ',';
  const head = splitLine(lines[0], sep).map((h) => h.toLowerCase().replace(/_/g, ' ').trim());
  const warnings: string[] = [];
  const headerIsText = head.some((h) => h !== '' && isNaN(Number(h.replace(',', '.'))));
  let colIdx: number[];
  let idCol = -1;
  let start = 1;
  if (headerIsText) {
    const byName = FEATURES.map((f) => head.indexOf(f));
    if (byName.every((i) => i >= 0)) colIdx = byName;
    else {
      const missing = FEATURES.filter((_, k) => byName[k] < 0);
      const numericCols = head.map((_, i) => i).filter((i) => !['id', 'identifiant', 'diagnosis', 'diagnostic', 'target'].includes(head[i]));
      if (numericCols.length < 30) throw new Error(`Colonnes manquantes : ${missing.slice(0, 5).join(', ')}${missing.length > 5 ? '…' : ''}. Utilisez le fichier d’exemple comme modèle.`);
      colIdx = numericCols.slice(0, 30);
      warnings.push('Les en-têtes ne correspondent pas aux noms attendus : les 30 premières colonnes numériques ont été utilisées dans l’ordre.');
    }
    idCol = head.findIndex((h) => h === 'id' || h === 'identifiant');
  } else {
    start = 0;
    colIdx = Array.from({ length: 30 }, (_, i) => i);
    warnings.push('Aucun en-tête détecté : les 30 premières colonnes ont été utilisées dans l’ordre du jeu WDBC.');
  }
  const rows: ParsedCsv['rows'] = [];
  for (let li = start; li < lines.length; li++) {
    if (rows.length >= maxRows) { warnings.push(`Seules les ${maxRows} premières lignes ont été analysées.`); break; }
    const cells = splitLine(lines[li], sep);
    const raw = colIdx.map((c) => (cells[c] ?? '').trim());
    const values = raw.map((s) => (s === '' ? NaN : Number(sep === ';' ? s.replace(',', '.') : s)));
    const bad = values.findIndex((v) => !Number.isFinite(v));
    if (bad >= 0) {
      throw new Error(`Ligne ${li + 1} : valeur non numérique ou manquante (colonne « ${FEATURES[bad]} »).`);
    }
    rows.push({ id: idCol >= 0 ? cells[idCol] : String(rows.length + 1), values });
  }
  if (rows.length === 0) throw new Error('Aucune ligne de données trouvée.');
  return { rows, warnings };
}

export function toCsv(header: string[], rows: (string | number)[][]): string {
  const esc = (v: string | number) => { const s = String(v); return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return [header, ...rows].map((r) => r.map(esc).join(',')).join('\n');
}

export function download(name: string, content: string, type = 'text/csv;charset=utf-8') {
  const blob = new Blob(['﻿' + content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
