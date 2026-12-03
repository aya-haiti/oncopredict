/** Résout A x = b (A carrée, n x n) par élimination de Gauss avec pivot partiel. */
export function solve(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-14) throw new Error('Système linéaire singulier');
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = c + 1; r < n; r++) {
      const f = M[r][c] / M[c][c];
      if (f === 0) continue;
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = M[r][n];
    for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k];
    x[r] = s / M[r][r];
  }
  return x;
}

/**
 * Régression ridge pondérée avec intercept, équivalente à
 * sklearn.linear_model.Ridge(alpha, fit_intercept=True).fit(X, y, sample_weight=w).
 */
export function weightedRidge(X: number[][], y: number[], w: number[], alpha: number) {
  const n = X.length, p = X[0].length;
  let sw = 0;
  const xm = new Array(p).fill(0);
  let ym = 0;
  for (let i = 0; i < n; i++) {
    sw += w[i]; ym += w[i] * y[i];
    for (let j = 0; j < p; j++) xm[j] += w[i] * X[i][j];
  }
  ym /= sw;
  for (let j = 0; j < p; j++) xm[j] /= sw;
  const A = Array.from({ length: p }, () => new Array(p).fill(0));
  const b = new Array(p).fill(0);
  const xc = new Array(p);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < p; j++) xc[j] = X[i][j] - xm[j];
    const yc = y[i] - ym;
    for (let j = 0; j < p; j++) {
      const wx = w[i] * xc[j];
      b[j] += wx * yc;
      for (let k = j; k < p; k++) A[j][k] += wx * xc[k];
    }
  }
  for (let j = 0; j < p; j++) {
    for (let k = 0; k < j; k++) A[j][k] = A[k][j];
    A[j][j] += alpha;
  }
  const coef = solve(A, b);
  const intercept = ym - coef.reduce((s, c, j) => s + c * xm[j], 0);
  // R² pondéré
  let ssr = 0, sst = 0;
  for (let i = 0; i < n; i++) {
    const pred = intercept + coef.reduce((s, c, j) => s + c * X[i][j], 0);
    ssr += w[i] * (y[i] - pred) ** 2;
    sst += w[i] * (y[i] - ym) ** 2;
  }
  return { coef, intercept, r2: sst > 0 ? 1 - ssr / sst : 1 };
}
