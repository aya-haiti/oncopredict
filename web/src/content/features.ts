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
  { key: 'mean', label: 'Valeurs moyennes', short: 'moyenne', description: 'Moyenne de la mesure sur l’ensemble des cellules observées.' },
  { key: 'error', label: 'Variabilité', short: 'variabilité', description: 'Indique à quel point la mesure varie d’une cellule à l’autre.' },
  { key: 'worst', label: 'Valeurs les plus élevées', short: 'maximale', description: 'Moyenne des trois cellules les plus marquées de l’échantillon.' },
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
