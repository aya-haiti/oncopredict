/** Libellés français des 30 variables du jeu WDBC. */
export interface BaseInfo { key: string; label: string; description: string; }
export const BASES: BaseInfo[] = [
  { key: 'radius', label: 'Rayon', description: 'Moyenne des distances entre le centre du noyau cellulaire et les points de son contour.' },
  { key: 'texture', label: 'Texture', description: "Écart-type des niveaux de gris de l'image." },
  { key: 'perimeter', label: 'Périmètre', description: 'Longueur du contour du noyau cellulaire.' },
  { key: 'area', label: 'Aire', description: 'Surface du noyau cellulaire.' },
  { key: 'smoothness', label: 'Régularité', description: 'Variation locale des longueurs de rayon le long du contour.' },
  { key: 'compactness', label: 'Compacité', description: 'Rapport périmètre² / aire − 1 : plus la forme s’éloigne d’un disque, plus la valeur augmente.' },
  { key: 'concavity', label: 'Concavité', description: 'Importance des portions concaves (creusées) du contour.' },
  { key: 'concave points', label: 'Points concaves', description: 'Nombre de portions concaves du contour.' },
  { key: 'symmetry', label: 'Symétrie', description: 'Symétrie du noyau cellulaire.' },
  { key: 'fractal dimension', label: 'Dimension fractale', description: 'Complexité du contour (approximation de la « ligne de côte » − 1).' },
];
export interface GroupInfo { key: 'mean' | 'error' | 'worst'; label: string; short: string; description: string; }
export const GROUPS: GroupInfo[] = [
  { key: 'mean', label: 'Valeurs moyennes', short: 'moyenne', description: 'Moyenne de la mesure sur l’ensemble des noyaux visibles dans l’image.' },
  { key: 'error', label: 'Erreurs standard', short: 'erreur standard', description: 'Erreur standard de la mesure : elle traduit sa variabilité entre les noyaux.' },
  { key: 'worst', label: 'Valeurs extrêmes', short: 'valeur extrême', description: 'Moyenne des trois valeurs les plus élevées observées dans l’image.' },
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
