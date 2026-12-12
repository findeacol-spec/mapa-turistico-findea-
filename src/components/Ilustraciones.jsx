import { useId } from 'react';

// Palma de moriche en silueta
export function Palma({ x, y, alto = 40, color = '#0F231A', grosor = 2.4 }) {
  const k = alto / 40;
  const cx = x + 2 * k;
  const cy = y - alto;
  const h = (dx, dy, ex, ey) => `M${cx} ${cy} q${dx * k} ${dy * k} ${ex * k} ${ey * k}`;
  return (
    <g stroke={color} strokeWidth={grosor} fill="none" strokeLinecap="round">
      <path d={`M${x} ${y} L${cx} ${cy}`} />
      <path d={h(-14, -4, -22, 6)} />
      <path d={h(-12, -12, -21, -9)} />
      <path d={h(0, -14, -5, -19)} />
      <path d={h(9, -13, 17, -14)} />
      <path d={h(14, -5, 21, 4)} />
    </g>
  );
}

const CIELO_NOCHE = ['#0F231A', '#6E2A35', '#C4502B', '#F2A23A'];

// Cielo de atardecer llanero para cabeceras
export function CieloAtardecer({ alto = 210, curva = true, className }) {
  const id = useId().replace(/:/g, '');
  const ancho = 440;
  const base = alto - (curva ? 26 : 0);
  return (
    <svg
      className={className}
      viewBox={`0 0 ${ancho} ${alto}`}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`c${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={CIELO_NOCHE[0]} />
          <stop offset="0.42" stopColor={CIELO_NOCHE[1]} />
          <stop offset="0.76" stopColor={CIELO_NOCHE[2]} />
          <stop offset="1" stopColor={CIELO_NOCHE[3]} />
        </linearGradient>
      </defs>
      <path
        d={curva ? `M0 0 H${ancho} V${base} C${ancho * 0.77} ${alto + 2} ${ancho * 0.23} ${alto + 2} 0 ${base} Z` : `M0 0 H${ancho} V${alto} H0 Z`}
        fill={`url(#c${id})`}
      />
      <circle cx={ancho * 0.79} cy={base - 8} r="58" fill="#E2C98A" opacity="0.18" />
      <circle cx={ancho * 0.79} cy={base - 8} r="38" fill="#E2C98A" opacity="0.92" className="sol-pulso" />
      <g stroke={CIELO_NOCHE[0]} strokeWidth="2" fill="none" strokeLinecap="round" className="garzas">
        <path d={`M${ancho * 0.58} ${alto * 0.34} q5 -4 10 0 q5 -4 10 0`} />
        <path d={`M${ancho * 0.64} ${alto * 0.42} q4 -3 8 0 q4 -3 8 0`} />
      </g>
      <path
        d={curva
          ? `M0 ${base - 8} C90 ${base - 16} 180 ${base - 10} 260 ${base - 16} S380 ${base - 14} ${ancho} ${base - 20} V${base} C${ancho * 0.77} ${alto + 2} ${ancho * 0.23} ${alto + 2} 0 ${base} Z`
          : `M0 ${alto - 24} C100 ${alto - 32} 220 ${alto - 26} 300 ${alto - 32} S400 ${alto - 30} ${ancho} ${alto - 36} V${alto} H0 Z`}
        fill="#0F231A"
      />
      <Palma x={46} y={base - 8} alto={40} color="#0F231A" />
      <Palma x={76} y={base - 10} alto={28} color="#0F231A" grosor={2} />
      <Palma x={ancho - 34} y={base - 18} alto={40} color="#0F231A" />
    </svg>
  );
}

// Ilustración de cada lugar (si el lugar tiene foto, se muestra la foto)
export function ArteLugar({ tipo, foto, alt = '', className, style }) {
  const id = useId().replace(/:/g, '');
  if (foto) return <img className={className} src={foto} alt={alt} loading="lazy" style={style} />;

  const escenas = {
    maloca: (
      <>
        <defs>
          <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0F231A" />
            <stop offset="0.45" stopColor="#8A2F33" />
            <stop offset="0.78" stopColor="#E0692C" />
            <stop offset="1" stopColor="#F8C15A" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill={`url(#g${id})`} />
        <circle cx="300" cy="200" r="84" fill="#E2C98A" opacity="0.2" />
        <circle cx="300" cy="200" r="50" fill="#FFD27A" />
        <path d="M0 232 C90 220 200 228 400 216 V300 H0 Z" fill="#3B2422" />
        <path d="M236 258 L300 160 L364 258 Z" fill="#3A2318" />
        <path d="M300 160 L262 258 M300 160 L282 258 M300 160 L318 258 M300 160 L338 258" stroke="#5A3A22" strokeWidth="2" />
        <path d="M288 258 L288 238 Q300 226 312 238 L312 258 Z" fill="#1A0F12" />
        <path d="M176 252 L210 198 L244 252 Z" fill="#33201A" />
        <path d="M0 262 C120 252 260 264 400 252 V300 H0 Z" fill="#0F231A" />
        <Palma x={34} y={264} alto={52} color="#0F231A" grosor={2.6} />
        <Palma x={378} y={258} alto={40} color="#0F231A" grosor={2.4} />
      </>
    ),
    garza: (
      <>
        <defs>
          <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9ED0C4" />
            <stop offset="1" stopColor="#F3E3B3" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill={`url(#g${id})`} />
        <circle cx="310" cy="96" r="30" fill="#FFF2C4" />
        <path d="M0 214 C100 202 240 214 400 200 V300 H0 Z" fill="#4E7A35" />
        <path d="M0 246 C130 236 270 248 400 238 V300 H0 Z" fill="#335A26" />
        <path d="M150 160 c13 0 24 -10 28 -24 c4 -10 14 -17 26 -14 l9 4 l-10 6 c0 21 -17 36 -42 36 h-14 l10 -10" fill="#FFFFFF" />
        <path d="M174 178 L170 210 M184 178 L184 210" stroke="#FFFFFF" strokeWidth="3" />
        <Palma x={52} y={232} alto={60} color="#193626" grosor={2.6} />
        <Palma x={360} y={224} alto={44} color="#193626" grosor={2.4} />
      </>
    ),
    agua: (
      <>
        <defs>
          <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7CC3D6" />
            <stop offset="1" stopColor="#F6E4B0" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill={`url(#g${id})`} />
        <circle cx="90" cy="90" r="34" fill="#FFE59A" />
        <path d="M0 190 C100 182 260 192 400 180 V300 H0 Z" fill="#5C8A3A" />
        <path d="M0 220 H400 V300 H0 Z" fill="#3E9DB8" />
        <g stroke="#CDEFF6" strokeWidth="5" fill="none" strokeLinecap="round">
          <path d="M30 246 c20 -12 40 -12 60 0 s40 12 60 0 s40 -12 60 0" />
          <path d="M170 272 c20 -12 40 -12 60 0 s40 12 60 0 s40 -12 60 0" />
        </g>
        <Palma x={310} y={198} alto={60} color="#193626" grosor={2.6} />
        <Palma x={350} y={194} alto={44} color="#193626" grosor={2.4} />
      </>
    ),
    atardecer: (
      <>
        <defs>
          <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3A1C3C" />
            <stop offset="0.5" stopColor="#B4432F" />
            <stop offset="1" stopColor="#F7B64C" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill={`url(#g${id})`} />
        <circle cx="200" cy="236" r="96" fill="#E2C98A" opacity="0.22" />
        <circle cx="200" cy="236" r="58" fill="#FFD27A" />
        <path d="M0 240 C120 232 280 242 400 230 V300 H0 Z" fill="#0F231A" />
        <Palma x={70} y={244} alto={70} color="#0F231A" grosor={3} />
        <Palma x={110} y={242} alto={46} color="#0F231A" grosor={2.6} />
        <Palma x={330} y={236} alto={62} color="#0F231A" grosor={3} />
      </>
    ),
    ciudad: (
      <>
        <rect width="400" height="300" fill="#E9DDC3" />
        <circle cx="300" cy="90" r="34" fill="#D4B062" opacity="0.8" />
        <g fill="#193626">
          <rect x="40" y="150" width="60" height="110" rx="4" />
          <rect x="110" y="120" width="50" height="140" rx="4" />
          <rect x="170" y="170" width="70" height="90" rx="4" />
          <rect x="250" y="135" width="44" height="125" rx="4" />
          <rect x="304" y="180" width="60" height="80" rx="4" />
        </g>
        <path d="M0 256 H400 V300 H0 Z" fill="#0F231A" />
      </>
    ),
  };

  return (
    <svg className={className} viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label={alt}>
      {escenas[tipo] || escenas.atardecer}
    </svg>
  );
}

// Franja tipo tejido de chinchorro
export function Tejido({ className }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg className={className} width="100%" height="14" aria-hidden="true">
      <defs>
        <pattern id={`t${id}`} width="30" height="14" patternUnits="userSpaceOnUse">
          <path d="M0 0 L7.5 14 L15 0 Z" fill="#1F8A8A" />
          <path d="M15 0 L22.5 14 L30 0 Z" fill="#D4B062" />
        </pattern>
      </defs>
      <rect width="100%" height="14" fill="#0F231A" />
      <rect width="100%" height="14" fill={`url(#t${id})`} />
    </svg>
  );
}
