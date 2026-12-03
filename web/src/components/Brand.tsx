/** Logotype OncoPredict : contour cellulaire stylisé et rayons de mesure. */
export function BrandMark({ size = 40 }: { size?: number }) {
  return (
    <svg className="brand-mark" width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect x="0.5" y="0.5" width="39" height="39" rx="3" fill="#1b3a8a" />
      <path d="M20 8.5c5.2 0 10.6 3.6 11 9.4.4 5.4-3.3 9.9-7.4 12-3.9 2-9.3 1.6-12.3-1.6-3.3-3.5-3.8-9.4-1.6-13.4C11.8 11 15.5 8.5 20 8.5z" fill="none" stroke="#fff" strokeWidth="1.8" />
      <circle cx="20" cy="20" r="2.2" fill="#fff" />
      <path d="M20 20 L30.6 17.2 M20 20 L13 28.6" stroke="#9fb4e6" strokeWidth="1.3" strokeDasharray="2 1.6" />
    </svg>
  );
}

/** Illustration scientifique sobre : noyau cellulaire, contour mesuré et rayons. */
export function CellIllustration() {
  const pts: [number, number][] = [];
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const r = 118 + 10 * Math.sin(3 * a) + 7 * Math.cos(5 * a + 0.6) - (Math.abs(Math.sin(a - 2.2)) < 0.18 ? 16 : 0);
    pts.push([200 + r * Math.cos(a), 170 + r * 0.86 * Math.sin(a)]);
  }
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ') + 'Z';
  const rays = [0, 8, 16, 24, 32, 40];
  return (
    <svg viewBox="0 0 400 340" role="img" aria-labelledby="ill-t ill-d" style={{ width: '100%', height: 'auto', display: 'block' }}>
      <title id="ill-t">Schéma d’un noyau cellulaire et de ses mesures</title>
      <desc id="ill-d">Contour d’un noyau cellulaire numérisé, avec des rayons tracés depuis le centre et des points de mesure sur le contour.</desc>
      <defs>
        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="#e6e9ef" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="400" height="340" fill="url(#grid)" />
      <path d={d} fill="#eef2fa" stroke="#1b3a8a" strokeWidth="2" />
      {rays.map((k) => (
        <g key={k}>
          <line x1="200" y1="170" x2={pts[k][0]} y2={pts[k][1]} stroke="#1b3a8a" strokeWidth="1" strokeDasharray="4 4" opacity=".7" />
          <circle cx={pts[k][0]} cy={pts[k][1]} r="4" fill="#fff" stroke="#1b3a8a" strokeWidth="1.5" />
        </g>
      ))}
      {pts.filter((_, i) => i % 4 === 2).map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="1.8" fill="#1b3a8a" />)}
      <circle cx="200" cy="170" r="5" fill="#1b3a8a" />
      <g fontFamily="Inter, sans-serif" fontSize="11" fill="#5a5f6a">
        <line x1="318" y1="160" x2="356" y2="128" stroke="#8a8f99" />
        <text x="300" y="120">rayon</text>
        <line x1="104" y1="258" x2="70" y2="292" stroke="#8a8f99" />
        <text x="22" y="306">contour (périmètre)</text>
        <line x1="236" y1="70" x2="262" y2="34" stroke="#8a8f99" />
        <text x="232" y="28">point concave</text>
      </g>
      <g transform="translate(22 22)" fontFamily="Inter, sans-serif">
        <rect width="98" height="44" fill="#fff" stroke="#c3c7cf" />
        <text x="10" y="18" fontSize="10" fill="#5a5f6a">Variables</text>
        <text x="10" y="35" fontSize="14" fontWeight="700" fill="#161616">30 mesures</text>
      </g>
      <g stroke="#18753c" strokeWidth="2" fill="none" transform="translate(326 266)">
        <rect x="0" y="0" width="52" height="52" fill="#fff" stroke="#c3c7cf" strokeWidth="1" />
        <polyline points="8,40 18,30 26,34 36,18 44,12" />
      </g>
    </svg>
  );
}
