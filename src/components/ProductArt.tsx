import type { ReactNode } from 'react';
import type { ProductPalette } from '../types';

const INK = '#211B18';
const CREAM = '#FFF9F0';

interface ProductArtProps {
  art: string;
  palette: ProductPalette;
  label?: string;
}

function Backdrop({ palette }: { palette: ProductPalette }) {
  return (
    <>
      <rect width="400" height="300" fill={palette.paper} />
      <circle cx="330" cy="58" r="74" fill={palette.accent} opacity="0.9" />
      <circle cx="66" cy="244" r="46" fill={palette.accent} opacity="0.22" />
      <path
        d="M26 260h348"
        stroke={palette.detail}
        strokeWidth="2"
        strokeDasharray="2 9"
        opacity="0.35"
      />
    </>
  );
}

function Artwork({ art, palette }: { art: string; palette: ProductPalette }) {
  const line = {
    fill: 'none',
    stroke: INK,
    strokeWidth: 6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  let body: ReactNode;
  switch (art) {
    case 'gradin':
      body = (
        <>
          <path
            d="M62 234h88v-52h78v-52h96v104h30"
            fill={CREAM}
            fillOpacity="0.7"
            stroke={INK}
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <path d="M58 256h284" {...line} />
          {[
            [108, 161],
            [192, 109],
            [286, 79],
          ].map(([x, y]) => (
            <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
              <path d="M-27 18Q-23-20 0-23Q23-20 27 18Z" fill={palette.accent} stroke={INK} strokeWidth="5" />
              <ellipse cx="0" cy="18" rx="32" ry="10" fill={CREAM} stroke={INK} strokeWidth="5" />
              <path d="M0-23v-13" {...line} strokeWidth="4" />
            </g>
          ))}
          <path d="M60 92c20-8 34-18 44-8" {...line} strokeWidth="3" opacity="0.35" />
        </>
      );
      break;
    case 'vide-poche':
      body = (
        <>
          <g transform="translate(200 155)">
            {[0, 72, 144, 216, 288].map((angle, index) => (
              <path
                key={angle}
                d="M0 0C-45-20-56-70-26-86C-4-98 22-82 30-54C39-25 26-8 0 0Z"
                fill={index % 2 === 0 ? palette.accent : palette.paper}
                stroke={INK}
                strokeWidth="5"
                transform={`rotate(${angle})`}
                opacity={index % 2 === 0 ? 1 : 0.9}
              />
            ))}
            <circle r="38" fill={CREAM} stroke={INK} strokeWidth="5" />
            <path d="M-10-15c15 5 21 15 19 30M-20-3c6 10 6 16 4 22" {...line} strokeWidth="5" />
            <circle cx="-22" cy="-22" r="8" fill={palette.detail} stroke={INK} strokeWidth="4" />
            <path d="m6-28 17-15" {...line} strokeWidth="4" />
          </g>
        </>
      );
      break;
    case 'chevalet':
      body = (
        <>
          <path d="M84 244 160 96h82l76 148Z" fill={palette.accent} stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M134 222h58l-27-56-42 30Z" fill={palette.paper} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <g transform="rotate(-11 200 132)">
            <rect x="126" y="48" width="148" height="172" rx="21" fill={CREAM} stroke={INK} strokeWidth="6" />
            <rect x="140" y="66" width="120" height="128" rx="10" fill={palette.accent} opacity="0.8" />
            <circle cx="200" cy="207" r="5" fill={INK} />
            <path d="M80 208c30 14 46 18 56 8" {...line} strokeWidth="5" />
          </g>
        </>
      );
      break;
    case 'galet':
      body = (
        <>
          <path d="M30 112c60-88 124 32 176 2 45-26 70 58 164 6" {...line} strokeWidth="10" />
          <g transform="rotate(-14 156 168)">
            <rect x="112" y="124" width="88" height="94" rx="28" fill={palette.accent} stroke={INK} strokeWidth="6" />
            <path d="M136 140c-4 14-4 26 0 40M176 140c4 14 4 26 0 40" {...line} strokeWidth="5" />
          </g>
          <g transform="rotate(12 274 174)">
            <rect x="238" y="132" width="72" height="82" rx="24" fill={CREAM} stroke={INK} strokeWidth="6" />
            <path d="M258 146c-3 10-3 20 0 30M290 146c3 10 3 20 0 30" {...line} strokeWidth="5" />
          </g>
        </>
      );
      break;
    case 'sablier':
      body = (
        <>
          <path d="M132 58h136M132 242h136" {...line} strokeWidth="8" />
          <path
            d="M156 58c0 54 44 72 44 92 0 20-44 38-44 92M244 58c0 54-44 72-44 92 0 20 44 38 44 92"
            {...line}
            fill={CREAM}
            fillOpacity="0.55"
          />
          <path d="M166 70c10 33 28 48 34 55 6-7 24-22 34-55Z" fill={palette.accent} opacity="0.9" />
          <path d="M200 180c4 16 18 34 34 52h-68c16-18 30-36 34-52Z" fill={palette.accent} opacity="0.9" />
          <circle cx="200" cy="151" r="4" fill={INK} />
          <path d="M305 174c20 0 28 18 28 36s-12 34-29 34" {...line} strokeWidth="5" />
        </>
      );
      break;
    case 'hachoir':
      body = (
        <>
          <path d="M44 132c28 78 108 112 156 112s128-34 156-112Z" fill="#EDF0EA" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M165 132V96c0-35 70-35 70 0v36Z" fill={palette.accent} stroke={INK} strokeWidth="6" />
          <path d="M183 96v28M217 96v28" {...line} strokeWidth="4" />
          <path d="M122 160c30 19 64 34 98 36" {...line} strokeWidth="3" opacity="0.45" />
          <path d="M58 86c15-14 32-12 41 3M92 62c12-8 24-4 31 8" {...line} strokeWidth="5" />
          <circle cx="330" cy="92" r="16" fill={palette.detail} stroke={INK} strokeWidth="5" />
          <path d="m322 102-8 12M338 102l8 12" {...line} strokeWidth="4" />
        </>
      );
      break;
    case 'planche':
      body = (
        <>
          <g transform="rotate(-7 200 152)">
            <path d="M76 72h248v154c0 24-18 34-44 34H110c-22 0-34-12-34-34Z" fill={CREAM} stroke={INK} strokeWidth="6" strokeLinejoin="round" />
            <path d="M76 198c34-22 74-12 108 6 47 26 98 6 140-16" fill={palette.accent} fillOpacity="0.6" stroke={INK} strokeWidth="5" />
            <circle cx="138" cy="116" r="20" fill={palette.accent} stroke={INK} strokeWidth="5" />
            <path d="M224 114c13-24 42-22 47 4-18 4-34 1-47-4Z" fill={palette.detail} opacity="0.82" stroke={INK} strokeWidth="4" />
            <path d="M104 84h168" {...line} strokeWidth="3" opacity="0.35" />
          </g>
        </>
      );
      break;
    case 'parapluie':
      body = (
        <>
          <path
            d="M48 146C60 48 340 48 352 146c-23 21-45 21-66 0-20 21-40 21-60 0-28 21-56 21-84 0-30 21-60 21-94 0Z"
            fill={palette.accent}
            stroke={INK}
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <path d="M200 63c-44 19-78 54-94 83M200 63c44 19 78 54 94 83M200 63v83" {...line} strokeWidth="4" />
          <path d="M200 146v92c0 32-42 32-42 5" {...line} strokeWidth="6" />
          <path d="M86 208c10 7 18 7 28 0M294 204c10 7 18 7 28 0" {...line} strokeWidth="4" opacity="0.6" />
          <path d="M52 76 45 96M100 40 94 58M316 66l7 19M348 112l8 18" {...line} strokeWidth="4" stroke={palette.detail} />
        </>
      );
      break;
    case 'pochette':
      body = (
        <>
          <path d="M116 134C78 24 322 24 284 134" {...line} strokeWidth="9" />
          <rect x="102" y="118" width="196" height="134" rx="34" fill={palette.accent} stroke={INK} strokeWidth="6" />
          <path d="M104 168c58 20 132 20 192 0" {...line} strokeWidth="5" />
          <path d="M132 204h72v30h-72Z" fill={palette.paper} stroke={INK} strokeWidth="5" />
          <path d="M256 118v22c0 12 14 12 14 0v-22" {...line} strokeWidth="4" />
          <circle cx="262" cy="162" r="5" fill={INK} />
          <path d="M198 52c18-12 40-9 56 6" {...line} strokeWidth="4" strokeDasharray="3 11" />
        </>
      );
      break;
    case 'coussin':
      body = (
        <>
          <path
            d="M110 108c0-60 180-60 180 0v62c0 50-28 78-64 60-18-10-34-10-52 0-36 18-64-10-64-60Z"
            fill={palette.accent}
            stroke={INK}
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <path d="M160 146c0-32 80-32 80 0 0 19-15 29-40 29s-40-10-40-29Z" fill={palette.paper} stroke={INK} strokeWidth="5" />
          <path d="M136 108c9-27 42-35 64-35s55 8 64 35" {...line} strokeWidth="4" strokeDasharray="3 10" />
          <circle cx="200" cy="217" r="9" fill={CREAM} stroke={INK} strokeWidth="4" />
          <path d="M200 209v16" {...line} strokeWidth="3" />
          <path d="M310 88c14-18 32-20 46-6M320 114c14-8 26-4 36 6" {...line} strokeWidth="4" opacity="0.55" />
        </>
      );
      break;
    case 'gourde':
      body = (
        <>
          <path
            d="M158 98c-36 26-44 90-32 136 8 34 140 34 148 0 12-46 4-110-32-136Z"
            fill={palette.accent}
            stroke={INK}
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <rect x="172" y="52" width="56" height="48" rx="15" fill={CREAM} stroke={INK} strokeWidth="6" />
          <path d="M222 70c26-22 48 2 31 25-8 10-19 15-31 18" {...line} strokeWidth="5" />
          <path d="M138 144c42 15 82 15 124 0M132 188c45 16 91 16 136 0M145 228c35 11 74 11 110 0" {...line} strokeWidth="4" opacity="0.65" />
          <path d="M200 54v-13" {...line} strokeWidth="6" />
          <circle cx="200" cy="34" r="10" fill={palette.paper} stroke={INK} strokeWidth="5" />
        </>
      );
      break;
    case 'boussole':
      body = (
        <>
          <path d="M200 34v46" {...line} strokeWidth="7" />
          <circle cx="200" cy="60" r="15" fill={palette.paper} stroke={INK} strokeWidth="5" />
          <rect x="128" y="102" width="144" height="102" rx="23" fill={CREAM} stroke={INK} strokeWidth="6" />
          <rect x="152" y="124" width="96" height="44" rx="8" fill={palette.accent} stroke={INK} strokeWidth="5" />
          <path d="M168 148h26M210 148h22" {...line} strokeWidth="4" />
          <circle cx="158" cy="187" r="7" fill={palette.detail} stroke={INK} strokeWidth="3" />
          <circle cx="242" cy="187" r="7" fill={palette.detail} stroke={INK} strokeWidth="3" />
          <path d="M178 204c-8 50 60 50 52 0" {...line} strokeWidth="8" />
          <path d="M165 78c-24 22-28 60-18 92M246 70c18 16 26 38 22 62" {...line} strokeWidth="4" opacity="0.5" />
        </>
      );
      break;
    default:
      body = (
        <>
          <rect x="108" y="84" width="184" height="150" rx="22" fill={CREAM} stroke={INK} strokeWidth="6" />
          <path d="M108 124h184M154 84V72c0-22 92-22 92 0v12" {...line} strokeWidth="5" />
          <path d="M148 176h104M148 200h66" {...line} strokeWidth="4" opacity="0.5" />
          <path d="m200 134 8 17 19 3-14 13 4 19-17-9-18 9 4-19-13-13 18-3Z" fill={palette.accent} stroke={INK} strokeWidth="4" />
        </>
      );
  }

  return (
    <>
      <Backdrop palette={palette} />
      {body}
    </>
  );
}

export function ProductArt({ art, palette, label }: ProductArtProps) {
  const decorative = !label;
  return (
    <svg
      className="product-art"
      viewBox="0 0 400 300"
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-label={label}
      preserveAspectRatio="xMidYMid slice"
    >
      <Artwork art={art} palette={palette} />
    </svg>
  );
}
