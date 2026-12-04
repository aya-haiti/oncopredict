/** Libellés français des 30 variables du jeu WDBC. */
export interface BaseInfo { key: string; label: string; description: string; }
export const BASES: BaseInfo[] = [
  { key: 'radius', label: 'Rayon', description: 'Taille du noyau, mesurée du centre jusqu’au contour.' },
  { key: 'texture', label: 'Texture', description: 'Variation des nuances de gris à l’intérieur du noyau.' },
  { key: 'perimeter', label: 'Périmètre', description: 'Longueur du contour du noyau cellulaire.' },
  { key: 'area', label: 'Aire', description: 'Surface du noyau cellulaire.' },
  { key: 'smoothness', label: 'Régularité', description: 'Douceur du contour : un contour lisse varie peu.' },
  { key: 'compactness', label: 'Compacité', description: 'Indique à quel point la forme s’éloigne d’un cercle régulier.' },
  { key: 'concavity', label: 'Concavité', description: 'Profondeur des creux présents sur le contour.' },
  { key: 'concave points', label: 'Points concaves', description: 'Nombre de creux présents sur le contour.' },
  { key: 'symmetry', label: 'Symétrie', description: 'Degré de symétrie de la forme du noyau.' },
  { key: 'fractal dimension', label: 'Complexité du contour', description: 'Complexité et irrégularité fine du contour.' },
];
export interface GroupInfo { key: 'mean' | 'error' | 'worst'; label: string; short: string; description: string; }
export const GROUPS: GroupInfo[] = [
  { key: 'mean', label: 'Valeurs moyennes', short: 'valeur moyenne', description: 'Moyenne de la mesure sur l’ensemble des cellules observées.' },
  { key: 'error', label: 'Variabilité', short: 'variabilité', description: 'Indique à quel point la mesure varie d’une cellule à l’autre.' },
  { key: 'worst', label: 'Valeurs les plus élevées', short: 'valeur maximale', description: 'Moyenne des trois cellules les plus marquées de l’échantillon.' },
];

export interface FeatureInfo { index: number; name: string; base: BaseInfo; group: GroupInfo; label: string; }

/** Index 0..29 → informations en français, dans l'ordre du modèle. */
export const FEATURE_INFO: FeatureInfo[] = (() => {
  const out: FeatureInfo[] = [];
  GROUPS.forEach((g, gi) => BASES.forEach((b, bi) => {
    const name = g.key === 'mean' ? `mean ${b.key}` : g.key === 'error' ? `${b.key} error` : `worst ${b.key}`;
    out.push({ index: gi * 10 + bi, name, base: b, group: g, label: `${b.label} (${g.short})` });
  }));
  return out;
})();

export const labelOf = (i: number) => FEATURE_INFO[i].label;

/** Ce que signifie une valeur haute ou basse, en langage courant. */
const PLAIN: Record<string, { high: string; low: string; topic: string }> = {
  radius: { high: 'des noyaux de grande taille', low: 'des noyaux de petite taille', topic: 'la taille des noyaux' },
  texture: { high: 'un aspect du noyau très contrasté', low: 'un aspect du noyau homogène', topic: 'l’aspect intérieur du noyau' },
  perimeter: { high: 'un contour de noyau étendu', low: 'un contour de noyau court', topic: 'la longueur du contour' },
  area: { high: 'une grande surface de noyau', low: 'une petite surface de noyau', topic: 'la surface des noyaux' },
  smoothness: { high: 'un contour peu lisse', low: 'un contour lisse', topic: 'la régularité du contour' },
  compactness: { high: 'une forme éloignée d’un cercle', low: 'une forme proche d’un cercle régulier', topic: 'la forme des noyaux' },
  concavity: { high: 'des creux profonds sur le contour', low: 'des creux peu marqués sur le contour', topic: 'la profondeur des creux du contour' },
  'concave points': { high: 'de nombreux creux sur le contour', low: 'peu de creux sur le contour', topic: 'le nombre de creux du contour' },
  symmetry: { high: 'une forme peu symétrique', low: 'une forme plutôt symétrique', topic: 'la symétrie des noyaux' },
  'fractal dimension': { high: 'un contour finement découpé', low: 'un contour peu découpé', topic: 'la finesse du contour' },
};

/** Phrase décrivant une mesure de ce cas, ex. « les cellules les plus marquées présentent une grande surface de noyau ». */
export function describe(j: number, isHigh: boolean): string {
  const f = FEATURE_INFO[j];
  const p = PLAIN[f.base.key];
  if (f.group.key === 'error') return isHigh ? `${p.topic} varie beaucoup d’une cellule à l’autre` : `${p.topic} est homogène d’une cellule à l’autre`;
  const what = isHigh ? p.high : p.low;
  return f.group.key === 'worst' ? `les cellules les plus marquées présentent ${what}` : `les cellules présentent en moyenne ${what}`;
}

/** Famille de critère (les trois mesures de taille sont regroupées). */
export const familyOf = (j: number) => {
  const k = FEATURE_INFO[j].base.key;
  return ['radius', 'perimeter', 'area'].includes(k) ? 'size' : ['concavity', 'concave points'].includes(k) ? 'creux' : k;
};
export const topicOf = (j: number) => PLAIN[FEATURE_INFO[j].base.key].topic;
