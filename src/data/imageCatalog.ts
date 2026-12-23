import heroDeskImg from '../assets/images/hero_studio_desk_1798036331656.jpg';
import catGardenImg from '../assets/images/search_cat_garden_1798036332251.jpg';
import castleCloudsImg from '../assets/images/search_castle_clouds_1798036332121.jpg';
import spacePlanetImg from '../assets/images/search_space_planet_1798036334860.jpg';
import oceanTurtleImg from '../assets/images/search_ocean_turtle_1798036334206.jpg';
import horseMeadowImg from '../assets/images/search_horse_meadow_1798036333514.jpg';
import type { CatalogImage } from '../types/studio';

export const HERO_STUDIO_IMAGE = heroDeskImg;

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export const QUICK_SEARCH_TERMS = [
  'Tiere',
  'Katzen',
  'Pferde',
  'Meer',
  'Weltall',
  'Schloss',
  'Blumen',
  'Natur',
  'Herbst',
  'Winter',
  'Essen',
  'Fantasie',
];

const VECTOR_ARTWORKS: CatalogImage[] = [
  {
    id: 'vec-fox-forest',
    title: 'Kleiner Fuchs im Abendwald',
    category: 'Tiere',
    tags: ['fuchs', 'wald', 'tiere', 'natur', 'herbst', 'baeume'],
    width: 800,
    height: 600,
    isSvg: true,
    creditLabel: 'Illustration · Sammlung',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FFE0B5"/>
            <stop offset="55%" stop-color="#F7A072"/>
            <stop offset="100%" stop-color="#B56576"/>
          </linearGradient>
        </defs>
        <rect width="800" height="600" fill="url(#sky)"/>
        <circle cx="585" cy="180" r="78" fill="#FFF3D6" opacity="0.9"/>
        <path d="M0 370 Q180 310 380 365 T800 340 L800 600 L0 600 Z" fill="#5D4E6D"/>
        <path d="M0 430 Q220 385 450 435 T800 410 L800 600 L0 600 Z" fill="#3B4252"/>
        <path d="M120 440 L120 260 L75 340 L165 340 Z" fill="#2E3440"/>
        <polygon points="120,170 60,305 180,305" fill="#2E3440"/>
        <polygon points="690,190 620,360 760,360" fill="#2E3440"/>
        <polygon points="690,260 610,415 770,415" fill="#252A34"/>
        <polygon points="240,240 190,375 290,375" fill="#3F4E4F"/>
        <ellipse cx="420" cy="485" rx="95" ry="52" fill="#D95D39"/>
        <path d="M350 495 Q285 470 295 420 Q340 430 375 480 Z" fill="#D95D39"/>
        <path d="M295 420 Q315 426 322 440 Q300 445 295 420 Z" fill="#FFF8F0"/>
        <polygon points="445,425 462,360 500,415" fill="#D95D39"/>
        <polygon points="505,425 538,365 548,430" fill="#D95D39"/>
        <ellipse cx="496" cy="442" rx="52" ry="44" fill="#E36D45"/>
        <path d="M446 446 Q496 472 546 446 Q532 486 496 488 Q460 486 446 446 Z" fill="#FFF8F0"/>
        <circle cx="478" cy="434" r="5" fill="#1F2937"/>
        <circle cx="514" cy="434" r="5" fill="#1F2937"/>
        <circle cx="496" cy="452" r="7" fill="#1F2937"/>
        <circle cx="476" cy="432" r="2" fill="#FFF"/>
        <circle cx="512" cy="432" r="2" fill="#FFF"/>
      </svg>
    `),
  },
  {
    id: 'vec-balloon-rainbow',
    title: 'Heißluftballon über Regenbogenhügeln',
    category: 'Fantasie',
    tags: ['ballon', 'regenbogen', 'himmel', 'wolken', 'fantasie', 'sommer'],
    width: 800,
    height: 600,
    isSvg: true,
    creditLabel: 'Illustration · Sammlung',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#A5D8FF"/>
            <stop offset="100%" stop-color="#E7F5FF"/>
          </linearGradient>
        </defs>
        <rect width="800" height="600" fill="url(#bg)"/>
        <path d="M120 560 A290 290 0 0 1 680 560" fill="none" stroke="#FF6B6B" stroke-width="20"/>
        <path d="M140 560 A270 270 0 0 1 660 560" fill="none" stroke="#FFD43B" stroke-width="20"/>
        <path d="M160 560 A250 250 0 0 1 640 560" fill="none" stroke="#69DB7C" stroke-width="20"/>
        <path d="M180 560 A230 230 0 0 1 620 560" fill="none" stroke="#4DABF7" stroke-width="20"/>
        <path d="M200 560 A210 210 0 0 1 600 560" fill="none" stroke="#B197FC" stroke-width="20"/>
        <g fill="#FFFFFF" opacity="0.92">
          <circle cx="160" cy="145" r="38"/><circle cx="200" cy="135" r="46"/><circle cx="245" cy="150" r="34"/>
          <circle cx="595" cy="120" r="32"/><circle cx="635" cy="110" r="42"/><circle cx="678" cy="126" r="30"/>
        </g>
        <path d="M0 490 Q200 420 420 475 T800 450 L800 600 L0 600 Z" fill="#8CE99A"/>
        <path d="M0 530 Q260 475 540 525 T800 500 L800 600 L0 600 Z" fill="#40C057"/>
        <g transform="translate(400,220)">
          <line x1="-18" y1="88" x2="-12" y2="128" stroke="#6C584C" stroke-width="2.5"/>
          <line x1="18" y1="88" x2="12" y2="128" stroke="#6C584C" stroke-width="2.5"/>
          <rect x="-20" y="128" width="40" height="30" rx="6" fill="#B07D62"/>
          <circle cx="0" cy="0" r="88" fill="#E64980"/>
          <path d="M0 -88 C-48 -40 -48 42 -18 88 L18 88 C48 42 48 -40 0 -88 Z" fill="#FFF0F6"/>
          <path d="M0 -88 C-22 -40 -22 42 -8 88 L8 88 C22 42 22 -40 0 -88 Z" fill="#FCC419"/>
          <rect x="-24" y="84" width="48" height="10" rx="4" fill="#862E9C"/>
        </g>
      </svg>
    `),
  },
  {
    id: 'vec-cherry-blossom',
    title: 'Kirschblütenzweig im Frühling',
    category: 'Blumen',
    tags: ['blumen', 'kirschbluete', 'fruehling', 'rosa', 'natur', 'zweig'],
    width: 800,
    height: 600,
    isSvg: true,
    creditLabel: 'Illustration · Sammlung',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
        <defs>
          <linearGradient id="cbg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FFF0F6"/>
            <stop offset="100%" stop-color="#E7F5FF"/>
          </linearGradient>
        </defs>
        <rect width="800" height="600" fill="url(#cbg)"/>
        <path d="M-20 430 Q180 340 360 280 T760 150" fill="none" stroke="#5C4033" stroke-width="18" stroke-linecap="round"/>
        <path d="M270 318 Q350 220 460 195" fill="none" stroke="#5C4033" stroke-width="10" stroke-linecap="round"/>
        <path d="M470 235 Q560 280 650 265" fill="none" stroke="#5C4033" stroke-width="8" stroke-linecap="round"/>
        <g transform="translate(175,352)">
          <circle cx="0" cy="-24" r="18" fill="#FFADD2"/><circle cx="22" cy="-7" r="18" fill="#FFDEEB"/>
          <circle cx="14" cy="20" r="18" fill="#FFADD2"/><circle cx="-14" cy="20" r="18" fill="#FFDEEB"/>
          <circle cx="-22" cy="-7" r="18" fill="#FFADD2"/><circle cx="0" cy="0" r="10" fill="#FFD43B"/>
        </g>
        <g transform="translate(365,250) scale(1.25)">
          <circle cx="0" cy="-24" r="18" fill="#F783AC"/><circle cx="22" cy="-7" r="18" fill="#FFDEEB"/>
          <circle cx="14" cy="20" r="18" fill="#FCC2D7"/><circle cx="-14" cy="20" r="18" fill="#FFDEEB"/>
          <circle cx="-22" cy="-7" r="18" fill="#F783AC"/><circle cx="0" cy="0" r="10" fill="#FFD43B"/>
        </g>
        <g transform="translate(475,185) scale(0.95)">
          <circle cx="0" cy="-24" r="18" fill="#FFDEEB"/><circle cx="22" cy="-7" r="18" fill="#FAA2C1"/>
          <circle cx="14" cy="20" r="18" fill="#FFDEEB"/><circle cx="-14" cy="20" r="18" fill="#FAA2C1"/>
          <circle cx="-22" cy="-7" r="18" fill="#FFDEEB"/><circle cx="0" cy="0" r="9" fill="#FAB005"/>
        </g>
        <g transform="translate(610,192) scale(1.15)">
          <circle cx="0" cy="-24" r="18" fill="#FCC2D7"/><circle cx="22" cy="-7" r="18" fill="#FFDEEB"/>
          <circle cx="14" cy="20" r="18" fill="#F783AC"/><circle cx="-14" cy="20" r="18" fill="#FFDEEB"/>
          <circle cx="-22" cy="-7" r="18" fill="#FCC2D7"/><circle cx="0" cy="0" r="10" fill="#FFD43B"/>
        </g>
        <g transform="translate(645,270) scale(0.8)">
          <circle cx="0" cy="-24" r="18" fill="#FAA2C1"/><circle cx="22" cy="-7" r="18" fill="#FFDEEB"/>
          <circle cx="14" cy="20" r="18" fill="#FAA2C1"/><circle cx="-14" cy="20" r="18" fill="#FFDEEB"/>
          <circle cx="-22" cy="-7" r="18" fill="#FAA2C1"/><circle cx="0" cy="0" r="9" fill="#FFD43B"/>
        </g>
        <ellipse cx="120" cy="480" rx="14" ry="7" fill="#FCC2D7" transform="rotate(-25 120 480)"/>
        <ellipse cx="320" cy="445" rx="12" ry="6" fill="#F783AC" transform="rotate(30 320 445)"/>
        <ellipse cx="520" cy="410" rx="15" ry="7" fill="#FFDEEB" transform="rotate(-12 520 410)"/>
        <ellipse cx="670" cy="470" rx="13" ry="6" fill="#FAA2C1" transform="rotate(22 670 470)"/>
      </svg>
    `),
  },
  {
    id: 'vec-owl-night',
    title: 'Freundliche Eule im Mondschein',
    category: 'Tiere',
    tags: ['eule', 'tiere', 'nacht', 'mond', 'wald', 'sterne'],
    width: 600,
    height: 800,
    isSvg: true,
    creditLabel: 'Illustration · Sammlung',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
        <rect width="600" height="800" fill="#1B263B"/>
        <circle cx="445" cy="145" r="76" fill="#F8F9FA"/>
        <circle cx="418" cy="128" r="70" fill="#1B263B"/>
        <g fill="#FFE066">
          <circle cx="110" cy="120" r="4"/><circle cx="185" cy="80" r="3"/><circle cx="290" cy="130" r="5"/>
          <circle cx="95" cy="240" r="3"/><circle cx="510" cy="290" r="4"/><circle cx="220" cy="220" r="2.5"/>
          <circle cx="150" cy="360" r="4"/><circle cx="470" cy="430" r="3"/>
        </g>
        <path d="M0 570 Q280 520 600 580" stroke="#415A77" stroke-width="26" fill="none"/>
        <path d="M40 562 L110 490 L130 500 L82 558 Z" fill="#415A77"/>
        <ellipse cx="300" cy="450" rx="115" ry="145" fill="#7F5539"/>
        <ellipse cx="300" cy="495" rx="76" ry="86" fill="#DDB892"/>
        <polygon points="215,340 245,270 278,332" fill="#7F5539"/>
        <polygon points="385,340 355,270 322,332" fill="#7F5539"/>
        <circle cx="258" cy="382" r="36" fill="#FFF8F0"/>
        <circle cx="342" cy="382" r="36" fill="#FFF8F0"/>
        <circle cx="262" cy="382" r="18" fill="#1B263B"/>
        <circle cx="338" cy="382" r="18" fill="#1B263B"/>
        <circle cx="268" cy="376" r="6" fill="#FFF"/>
        <circle cx="344" cy="376" r="6" fill="#FFF"/>
        <polygon points="282,406 318,406 300,442" fill="#F59F00"/>
        <path d="M185 430 Q150 510 212 560 Q222 495 185 430 Z" fill="#582F0E"/>
        <path d="M415 430 Q450 510 388 560 Q378 495 415 430 Z" fill="#582F0E"/>
        <rect x="260" y="572" width="12" height="22" rx="6" fill="#F59F00"/>
        <rect x="276" y="572" width="12" height="22" rx="6" fill="#F59F00"/>
        <rect x="314" y="572" width="12" height="22" rx="6" fill="#F59F00"/>
        <rect x="330" y="572" width="12" height="22" rx="6" fill="#F59F00"/>
      </svg>
    `),
  },
  {
    id: 'vec-cupcake-sweet',
    title: 'Erdbeer-Cupcake mit Streuseln',
    category: 'Essen',
    tags: ['essen', 'cupcake', 'kuchen', 'erdbeere', 'suess', 'rosa'],
    width: 600,
    height: 600,
    isSvg: true,
    creditLabel: 'Illustration · Sammlung',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
        <rect width="600" height="600" fill="#FFF0F6"/>
        <circle cx="300" cy="300" r="215" fill="#FFDEEB"/>
        <polygon points="180,340 420,340 385,490 215,490" fill="#15AABF"/>
        <line x1="230" y1="340" x2="245" y2="490" stroke="#0C8599" stroke-width="6"/>
        <line x1="300" y1="340" x2="300" y2="490" stroke="#0C8599" stroke-width="6"/>
        <line x1="370" y1="340" x2="355" y2="490" stroke="#0C8599" stroke-width="6"/>
        <path d="M150 338 C145 270 215 245 300 245 C385 245 455 270 450 338 C425 362 390 345 350 358 C305 372 260 348 220 358 C185 366 162 356 150 338 Z" fill="#F783AC"/>
        <path d="M195 258 C195 190 265 170 300 170 C340 170 405 195 405 258 Z" fill="#FCC2D7"/>
        <path d="M245 182 C245 140 285 128 300 120 C315 128 355 140 355 182 Z" fill="#FFDEEB"/>
        <circle cx="300" cy="112" r="28" fill="#E03131"/>
        <path d="M300 84 Q312 62 332 58" stroke="#2F9E44" stroke-width="6" fill="none" stroke-linecap="round"/>
        <rect x="225" y="290" width="22" height="7" rx="3.5" fill="#FFD43B" transform="rotate(-24 225 290)"/>
        <rect x="330" y="280" width="22" height="7" rx="3.5" fill="#4DABF7" transform="rotate(28 330 280)"/>
        <rect x="275" y="232" width="22" height="7" rx="3.5" fill="#69DB7C" transform="rotate(14 275 232)"/>
        <rect x="360" y="318" width="22" height="7" rx="3.5" fill="#FFFFFF" transform="rotate(-12 360 318)"/>
        <rect x="210" y="318" width="20" height="7" rx="3.5" fill="#FFFFFF" transform="rotate(35 210 318)"/>
      </svg>
    `),
  },
  {
    id: 'vec-mountain-sunset',
    title: 'Alpenberge im Sonnenuntergang',
    category: 'Natur',
    tags: ['berge', 'natur', 'sonnenuntergang', 'landschaft', 'wandern', 'himmel'],
    width: 800,
    height: 600,
    isSvg: true,
    creditLabel: 'Illustration · Sammlung',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
        <defs>
          <linearGradient id="msky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#4C6EF5"/>
            <stop offset="48%" stop-color="#FF922B"/>
            <stop offset="100%" stop-color="#FFE066"/>
          </linearGradient>
        </defs>
        <rect width="800" height="600" fill="url(#msky)"/>
        <circle cx="400" cy="300" r="88" fill="#FFF9DB"/>
        <polygon points="0,470 190,210 390,470" fill="#748FFC"/>
        <polygon points="290,470 520,180 760,470" fill="#5C7CFA"/>
        <polygon points="520,180 462,253 502,240 532,265 568,242" fill="#FFF9DB"/>
        <polygon points="190,210 144,272 178,258 205,278 232,264" fill="#FFF9DB"/>
        <polygon points="-30,520 140,320 340,520" fill="#364FC7"/>
        <polygon points="480,520 690,305 840,520" fill="#2B429E"/>
        <rect y="465" width="800" height="135" fill="#1864AB"/>
        <path d="M290 500 L510 500 M330 524 L470 524 M360 548 L440 548" stroke="#FFE066" stroke-width="5" stroke-linecap="round" opacity="0.65"/>
      </svg>
    `),
  },
  {
    id: 'vec-jellyfish-sea',
    title: 'Schwebende Quallen im Tiefblau',
    category: 'Meer',
    tags: ['meer', 'qualle', 'wasser', 'blau', 'ozean', 'unterwasser'],
    width: 600,
    height: 800,
    isSvg: true,
    creditLabel: 'Illustration · Sammlung',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
        <defs>
          <linearGradient id="ocean" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#15AABF"/>
            <stop offset="50%" stop-color="#1864AB"/>
            <stop offset="100%" stop-color="#0B2545"/>
          </linearGradient>
        </defs>
        <rect width="600" height="800" fill="url(#ocean)"/>
        <g fill="none" stroke="#FCC2D7" stroke-width="7" stroke-linecap="round" opacity="0.85">
          <path d="M225 320 Q195 420 235 510 T215 660"/>
          <path d="M275 330 Q255 440 285 540 T260 690"/>
          <path d="M325 330 Q355 430 315 535 T340 675"/>
          <path d="M375 320 Q410 415 365 505 T390 640"/>
        </g>
        <path d="M180 310 C180 185 420 185 420 310 C385 338 355 318 300 332 C245 344 210 318 180 310 Z" fill="#FFDEEB" opacity="0.9"/>
        <path d="M210 295 C215 220 385 220 390 295" fill="none" stroke="#F783AC" stroke-width="10"/>
        <g transform="translate(460,500) scale(0.45)">
          <path d="M-40 30 Q-55 110 -25 180 M0 30 Q20 110 -5 190 M40 30 Q65 110 30 175" stroke="#99E9F2" stroke-width="10" fill="none" stroke-linecap="round"/>
          <path d="M-75 28 C-75 -65 75 -65 75 28 Z" fill="#E3FAFC" opacity="0.88"/>
        </g>
        <g fill="#FFFFFF" opacity="0.45">
          <circle cx="120" cy="180" r="12"/><circle cx="145" cy="145" r="7"/>
          <circle cx="480" cy="210" r="10"/><circle cx="95" cy="520" r="9"/>
          <circle cx="515" cy="660" r="14"/><circle cx="150" cy="690" r="6"/>
        </g>
      </svg>
    `),
  },
  {
    id: 'vec-rocket-stars',
    title: 'Kleine Rakete zu den Sternen',
    category: 'Weltall',
    tags: ['weltall', 'rakete', 'sterne', 'abenteuer', 'mond', 'fantasie'],
    width: 600,
    height: 800,
    isSvg: true,
    creditLabel: 'Illustration · Sammlung',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
        <rect width="600" height="800" fill="#111936"/>
        <circle cx="110" cy="150" r="46" fill="#4DABF7" opacity="0.85"/>
        <circle cx="485" cy="610" r="68" fill="#E599F7" opacity="0.7"/>
        <g fill="#FFF3BF">
          <circle cx="80" cy="360" r="3"/><circle cx="240" cy="95" r="4"/><circle cx="460" cy="150" r="5"/>
          <circle cx="520" cy="320" r="3"/><circle cx="150" cy="620" r="4"/><circle cx="380" cy="480" r="2.5"/>
          <circle cx="410" cy="90" r="3"/><circle cx="70" cy="700" r="4"/>
        </g>
        <g transform="translate(300,380) rotate(-28)">
          <path d="M-34 115 Q0 235 34 115 Z" fill="#FF922B"/>
          <path d="M-18 115 Q0 185 18 115 Z" fill="#FFE066"/>
          <polygon points="-58,52 -108,118 -40,104" fill="#D6336C"/>
          <polygon points="58,52 108,118 40,104" fill="#D6336C"/>
          <path d="M-56 105 C-62 -25 -32 -118 0 -155 C32 -118 62 -25 56 105 Z" fill="#F8F9FA"/>
          <path d="M-34 -95 C-18 -130 -8 -146 0 -155 C8 -146 18 -130 34 -95 Z" fill="#D6336C"/>
          <circle cx="0" cy="-22" r="32" fill="#339AF0" stroke="#CBD5E1" stroke-width="8"/>
          <circle cx="-10" cy="-32" r="8" fill="#E7F5FF"/>
        </g>
      </svg>
    `),
  },
  {
    id: 'vec-autumn-leaves',
    title: 'Herbstblätter und Eicheln',
    category: 'Herbst',
    tags: ['herbst', 'blaetter', 'eichel', 'natur', 'orange', 'wald'],
    width: 800,
    height: 600,
    isSvg: true,
    creditLabel: 'Illustration · Sammlung',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
        <rect width="800" height="600" fill="#FFF4E6"/>
        <g transform="translate(215,295) rotate(-22)">
          <path d="M0 -135 C55 -70 95 -10 75 65 C55 110 15 120 0 120 C-15 120 -55 110 -75 65 C-95 -10 -55 -70 0 -135 Z" fill="#E8590C"/>
          <path d="M0 -115 L0 155 M0 -40 L40 -10 M0 -10 L-42 18 M0 32 L45 55 M0 60 L-40 82" stroke="#FFD8A8" stroke-width="6" fill="none" stroke-linecap="round"/>
        </g>
        <g transform="translate(465,245) rotate(18)">
          <path d="M0 -120 C52 -50 88 -5 68 62 C50 100 14 110 0 110 C-14 110 -50 100 -68 62 C-88 -5 -52 -50 0 -120 Z" fill="#FCC419"/>
          <path d="M0 -98 L0 142 M0 -25 L36 0 M0 12 L-38 35 M0 52 L34 72" stroke="#FFF9DB" stroke-width="5" fill="none" stroke-linecap="round"/>
        </g>
        <g transform="translate(615,410) rotate(-14)">
          <path d="M0 -92 C40 -42 66 -2 50 48 C36 80 10 86 0 86 C-10 86 -36 80 -50 48 C-66 -2 -40 -42 0 -92 Z" fill="#C92A2A"/>
          <path d="M0 -72 L0 112" stroke="#FFC9C9" stroke-width="4" fill="none"/>
        </g>
        <g transform="translate(365,445) rotate(28)">
          <path d="M-38 0 C-38 56 38 56 38 0 Z" fill="#B07D62"/>
          <ellipse cx="0" cy="-6" rx="44" ry="20" fill="#6C584C"/>
          <path d="M0 -26 L0 -46" stroke="#4A3B32" stroke-width="7" stroke-linecap="round"/>
        </g>
      </svg>
    `),
  },
  {
    id: 'vec-winter-cabin',
    title: 'Verschneite Holzhütte im Winter',
    category: 'Winter',
    tags: ['winter', 'schnee', 'haus', 'huette', 'tannen', 'nacht'],
    width: 800,
    height: 600,
    isSvg: true,
    creditLabel: 'Illustration · Sammlung',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
        <rect width="800" height="600" fill="#2B3A67"/>
        <circle cx="640" cy="125" r="46" fill="#FFF9DB"/>
        <g fill="#FFFFFF" opacity="0.85">
          <circle cx="110" cy="90" r="5"/><circle cx="240" cy="135" r="4"/><circle cx="380" cy="70" r="5"/>
          <circle cx="505" cy="180" r="4"/><circle cx="160" cy="240" r="3"/><circle cx="715" cy="235" r="5"/>
          <circle cx="320" cy="255" r="4"/><circle cx="565" cy="80" r="3"/>
        </g>
        <path d="M0 430 Q260 390 520 435 T800 410 L800 600 L0 600 Z" fill="#E9ECEF"/>
        <polygon points="150,240 90,425 210,425" fill="#2F9E44"/>
        <polygon points="150,240 120,335 180,335" fill="#F8F9FA"/>
        <polygon points="650,220 580,420 720,420" fill="#2B8A3E"/>
        <polygon points="650,220 618,318 682,318" fill="#F8F9FA"/>
        <rect x="295" y="340" width="210" height="145" rx="6" fill="#8D5524"/>
        <polygon points="270,350 400,245 530,350" fill="#C92A2A"/>
        <path d="M266 352 Q335 305 400 245 Q465 305 534 352 Q495 362 465 344 L400 282 L335 344 Q305 362 266 352 Z" fill="#FFFFFF"/>
        <rect x="330" y="385" width="52" height="52" rx="4" fill="#FFE066" stroke="#5C3D2E" stroke-width="5"/>
        <rect x="422" y="385" width="52" height="100" rx="4" fill="#5C3D2E"/>
        <circle cx="462" cy="435" r="4" fill="#FFD43B"/>
      </svg>
    `),
  },
  {
    id: 'vec-ice-cream',
    title: 'Buntes Sommer-Eis in der Waffel',
    category: 'Essen',
    tags: ['essen', 'eis', 'sommer', 'waffel', 'suess', 'bunt'],
    width: 600,
    height: 800,
    isSvg: true,
    creditLabel: 'Illustration · Sammlung',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
        <rect width="600" height="800" fill="#E3FAFC"/>
        <circle cx="300" cy="360" r="220" fill="#C5F6FA"/>
        <polygon points="195,430 405,430 300,710" fill="#F0B67F"/>
        <line x1="220" y1="450" x2="365" y2="540" stroke="#D18E54" stroke-width="5"/>
        <line x1="380" y1="450" x2="235" y2="540" stroke="#D18E54" stroke-width="5"/>
        <line x1="255" y1="530" x2="335" y2="610" stroke="#D18E54" stroke-width="5"/>
        <line x1="345" y1="530" x2="265" y2="610" stroke="#D18E54" stroke-width="5"/>
        <circle cx="245" cy="378" r="82" fill="#8CE99A"/>
        <circle cx="355" cy="378" r="82" fill="#FFE066"/>
        <circle cx="300" cy="272" r="90" fill="#F783AC"/>
        <circle cx="272" cy="242" r="18" fill="#FFDEEB" opacity="0.7"/>
        <circle cx="300" cy="168" r="26" fill="#E03131"/>
        <path d="M300 142 Q325 110 342 120" stroke="#2F9E44" stroke-width="6" fill="none" stroke-linecap="round"/>
      </svg>
    `),
  },
  {
    id: 'vec-sunflower-field',
    title: 'Sonnenblumen am Sommertag',
    category: 'Blumen',
    tags: ['blumen', 'sonnenblume', 'sommer', 'gelb', 'natur', 'wiese'],
    width: 800,
    height: 600,
    isSvg: true,
    creditLabel: 'Illustration · Sammlung',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
        <rect width="800" height="600" fill="#74C0FC"/>
        <rect y="395" width="800" height="205" fill="#40C057"/>
        <rect x="234" y="290" width="16" height="230" fill="#2B8A3E"/>
        <rect x="492" y="245" width="18" height="275" fill="#2B8A3E"/>
        <ellipse cx="205" cy="400" rx="45" ry="20" fill="#37B24D" transform="rotate(-24 205 400)"/>
        <ellipse cx="540" cy="380" rx="52" ry="22" fill="#37B24D" transform="rotate(22 540 380)"/>
        <g transform="translate(242,278)">
          <g fill="#FFD43B">
            <ellipse rx="22" ry="62"/><ellipse rx="22" ry="62" transform="rotate(30)"/>
            <ellipse rx="22" ry="62" transform="rotate(60)"/><ellipse rx="22" ry="62" transform="rotate(90)"/>
            <ellipse rx="22" ry="62" transform="rotate(120)"/><ellipse rx="22" ry="62" transform="rotate(150)"/>
          </g>
          <circle r="38" fill="#5C3D2E"/>
        </g>
        <g transform="translate(501,228) scale(1.22)">
          <g fill="#FCC419">
            <ellipse rx="22" ry="62"/><ellipse rx="22" ry="62" transform="rotate(30)"/>
            <ellipse rx="22" ry="62" transform="rotate(60)"/><ellipse rx="22" ry="62" transform="rotate(90)"/>
            <ellipse rx="22" ry="62" transform="rotate(120)"/><ellipse rx="22" ry="62" transform="rotate(150)"/>
          </g>
          <circle r="38" fill="#5C3D2E"/>
        </g>
        <circle cx="95" cy="95" r="48" fill="#FFF3BF"/>
      </svg>
    `),
  },
  {
    id: 'vec-bunny-meadow',
    title: 'Kleines Häschen im Klee',
    category: 'Tiere',
    tags: ['hase', 'tiere', 'fruehling', 'wiese', 'blumen', 'niedlich'],
    width: 800,
    height: 600,
    isSvg: true,
    creditLabel: 'Illustration · Sammlung',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
        <rect width="800" height="600" fill="#D3F9D8"/>
        <path d="M0 370 Q240 315 510 365 T800 340 L800 600 L0 600 Z" fill="#8CE99A"/>
        <ellipse cx="400" cy="395" rx="108" ry="86" fill="#FFFFFF"/>
        <circle cx="295" cy="435" rx="34" ry="34" r="32" fill="#FFFFFF"/>
        <ellipse cx="368" cy="215" rx="22" ry="72" fill="#FFFFFF" transform="rotate(-12 368 215)"/>
        <ellipse cx="368" cy="215" rx="11" ry="48" fill="#FCC2D7" transform="rotate(-12 368 215)"/>
        <ellipse cx="436" cy="215" rx="22" ry="72" fill="#FFFFFF" transform="rotate(12 436 215)"/>
        <ellipse cx="436" cy="215" rx="11" ry="48" fill="#FCC2D7" transform="rotate(12 436 215)"/>
        <circle cx="400" cy="308" r="68" fill="#FFFFFF"/>
        <circle cx="378" cy="300" r="7" fill="#2B2D42"/>
        <circle cx="422" cy="300" r="7" fill="#2B2D42"/>
        <circle cx="400" cy="322" r="9" fill="#F783AC"/>
        <circle cx="358" cy="325" r="11" fill="#FFDEEB"/>
        <circle cx="442" cy="325" r="11" fill="#FFDEEB"/>
        <g transform="translate(175,460)"><circle r="14" fill="#FFD43B"/><circle cy="-16" r="12" fill="#FFF"/><circle cx="15" cy="-5" r="12" fill="#FFF"/><circle cx="9" cy="13" r="12" fill="#FFF"/><circle cx="-9" cy="13" r="12" fill="#FFF"/><circle cx="-15" cy="-5" r="12" fill="#FFF"/><circle r="10" fill="#FFD43B"/></g>
        <g transform="translate(625,470) scale(1.15)"><circle cy="-16" r="12" fill="#FFDEEB"/><circle cx="15" cy="-5" r="12" fill="#FFDEEB"/><circle cx="9" cy="13" r="12" fill="#FFDEEB"/><circle cx="-9" cy="13" r="12" fill="#FFDEEB"/><circle cx="-15" cy="-5" r="12" fill="#FFDEEB"/><circle r="10" fill="#FCC419"/></g>
      </svg>
    `),
  },
  {
    id: 'vec-sailboat-sea',
    title: 'Rotes Segelboot bei Sonnenschein',
    category: 'Meer',
    tags: ['meer', 'boot', 'segel', 'sommer', 'urlaub', 'wasser'],
    width: 800,
    height: 600,
    isSvg: true,
    creditLabel: 'Illustration · Sammlung',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
        <rect width="800" height="600" fill="#D0EBFF"/>
        <circle cx="620" cy="140" r="56" fill="#FFE066"/>
        <path d="M0 390 Q100 360 200 390 T400 390 T600 390 T800 390 L800 600 L0 600 Z" fill="#339AF0"/>
        <path d="M0 450 Q120 420 240 450 T480 450 T720 450 T960 450 L800 600 L0 600 Z" fill="#1C7ED6"/>
        <rect x="394" y="150" width="10" height="225" fill="#495057"/>
        <polygon points="404,162 404,350 538,350" fill="#FFFFFF"/>
        <polygon points="390,192 390,342 290,342" fill="#D6336C"/>
        <polygon points="245,358 565,358 518,425 292,425" fill="#C92A2A"/>
        <rect x="292" y="376" width="226" height="10" fill="#FFF0F6"/>
      </svg>
    `),
  },
  {
    id: 'vec-unicorn-pastel',
    title: 'Pastell-Sternenhimmel & Wolken',
    category: 'Fantasie',
    tags: ['fantasie', 'sterne', 'pastell', 'wolken', 'traum', 'himmel'],
    width: 800,
    height: 600,
    isSvg: true,
    creditLabel: 'Illustration · Sammlung',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
        <defs>
          <linearGradient id="pbg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FCC2D7"/>
            <stop offset="50%" stop-color="#D0BFFF"/>
            <stop offset="100%" stop-color="#A5D8FF"/>
          </linearGradient>
        </defs>
        <rect width="800" height="600" fill="url(#pbg)"/>
        <polygon points="400,105 426,180 505,180 442,226 466,302 400,256 334,302 358,226 295,180 374,180" fill="#FFF9DB"/>
        <polygon points="180,190 194,230 236,230 202,254 215,295 180,270 145,295 158,254 124,230 166,230" fill="#FFFFFF" opacity="0.85"/>
        <polygon points="625,175 639,215 681,215 647,239 660,280 625,255 590,280 603,239 569,215 611,215" fill="#FFFFFF" opacity="0.85"/>
        <g fill="#FFFFFF" opacity="0.92">
          <circle cx="130" cy="480" r="88"/><circle cx="245" cy="470" r="102"/>
          <circle cx="385" cy="495" r="95"/><circle cx="520" cy="465" r="110"/><circle cx="675" cy="485" r="98"/>
        </g>
      </svg>
    `),
  },
  {
    id: 'vec-dog-happy',
    title: 'Fröhlicher Dackel mit Halstuch',
    category: 'Tiere',
    tags: ['hund', 'dackel', 'tiere', 'halstuch', 'suess', 'haustier'],
    width: 800,
    height: 600,
    isSvg: true,
    creditLabel: 'Illustration · Sammlung',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
        <rect width="800" height="600" fill="#FFF8EB"/>
        <circle cx="400" cy="300" r="215" fill="#FFE8CC"/>
        <rect x="240" y="340" width="260" height="105" rx="52" fill="#8D5524"/>
        <rect x="260" y="420" width="38" height="72" rx="18" fill="#704214"/>
        <rect x="442" y="420" width="38" height="72" rx="18" fill="#704214"/>
        <path d="M242 368 Q195 340 198 300" stroke="#8D5524" stroke-width="18" stroke-linecap="round" fill="none"/>
        <circle cx="508" cy="272" r="76" fill="#A0622C"/>
        <ellipse cx="468" cy="296" rx="34" ry="62" fill="#5C3D2E" transform="rotate(14 468 296)"/>
        <ellipse cx="578" cy="292" rx="46" ry="30" fill="#C68642"/>
        <circle cx="614" cy="284" r="13" fill="#212529"/>
        <circle cx="526" cy="258" r="9" fill="#212529"/>
        <circle cx="529" cy="255" r="3" fill="#FFFFFF"/>
        <polygon points="455,342 528,342 492,412" fill="#D6336C"/>
      </svg>
    `),
  },
  {
    id: 'vec-tea-book',
    title: 'Gemütliche Teetasse & Lieblingsbuch',
    category: 'Essen',
    tags: ['tee', 'buch', 'lesen', 'herbst', 'gemuetlich', 'essen'],
    width: 800,
    height: 600,
    isSvg: true,
    creditLabel: 'Illustration · Sammlung',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
        <rect width="800" height="600" fill="#F1F3F5"/>
        <rect y="430" width="800" height="170" fill="#E9ECEF"/>
        <rect x="145" y="340" width="320" height="90" rx="10" fill="#D6336C"/>
        <rect x="160" y="352" width="305" height="66" rx="4" fill="#FFF9DB"/>
        <rect x="165" y="270" width="270" height="72" rx="10" fill="#1C7ED6"/>
        <rect x="180" y="282" width="255" height="48" rx="4" fill="#F8F9FA"/>
        <ellipse cx="570" cy="432" rx="92" ry="18" fill="#CED4DA"/>
        <path d="M495 310 L645 310 L628 422 Q570 442 512 422 Z" fill="#FFFFFF" stroke="#DEE2E6" stroke-width="4"/>
        <path d="M640 330 Q685 330 685 365 Q685 400 634 400" fill="none" stroke="#FFFFFF" stroke-width="14"/>
        <path d="M545 270 Q535 240 555 215 M580 265 Q595 235 578 205" stroke="#ADB5BD" stroke-width="6" fill="none" stroke-linecap="round"/>
      </svg>
    `),
  },
  {
    id: 'vec-abstract-watercolor',
    title: 'Aquarell-Farbflächen in Rosé & Blau',
    category: 'Natur',
    tags: ['aquarell', 'muster', 'hintergrund', 'rosa', 'blau', 'kreativ'],
    width: 800,
    height: 600,
    isSvg: true,
    creditLabel: 'Illustration · Sammlung',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
        <rect width="800" height="600" fill="#FFFFFF"/>
        <circle cx="240" cy="220" r="190" fill="#FCC2D7" opacity="0.62"/>
        <circle cx="520" cy="210" r="175" fill="#A5D8FF" opacity="0.62"/>
        <circle cx="400" cy="410" r="185" fill="#FFE066" opacity="0.5"/>
        <circle cx="620" cy="420" r="150" fill="#B2F2BB" opacity="0.55"/>
        <circle cx="195" cy="430" r="135" fill="#D0BFFF" opacity="0.55"/>
      </svg>
    `),
  },
  {
    id: 'vec-tulip-bouquet',
    title: 'Bunter Tulpenstrauß in der Vase',
    category: 'Blumen',
    tags: ['blumen', 'tulpe', 'fruehling', 'vase', 'bunt', 'strauss'],
    width: 600,
    height: 800,
    isSvg: true,
    creditLabel: 'Illustration · Sammlung',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
        <rect width="600" height="800" fill="#F8F9FA"/>
        <path d="M250 420 L215 245 M300 420 L300 185 M350 420 L385 255" stroke="#2F9E44" stroke-width="12" stroke-linecap="round"/>
        <path d="M215 245 C175 235 170 175 200 155 L218 190 L234 150 L252 192 L265 158 C275 190 260 240 215 245 Z" fill="#E64980"/>
        <path d="M300 190 C258 180 255 115 285 95 L302 130 L318 90 L334 132 L348 100 C358 135 342 182 300 190 Z" fill="#FCC419"/>
        <path d="M385 258 C345 248 340 188 370 168 L388 202 L404 162 L420 205 L435 170 C444 205 428 250 385 258 Z" fill="#845EF7"/>
        <ellipse cx="220" cy="360" rx="22" ry="62" fill="#51CF66" transform="rotate(-24 220 360)"/>
        <ellipse cx="380" cy="365" rx="22" ry="60" fill="#40C057" transform="rotate(24 380 365)"/>
        <path d="M215 415 L385 415 L425 650 Q300 682 175 650 Z" fill="#74C0FC"/>
        <rect x="200" y="395" width="200" height="28" rx="14" fill="#4DABF7"/>
      </svg>
    `),
  },
];

export const GENERATED_CATALOG_IMAGES: CatalogImage[] = [
  {
    id: 'gen-cat-garden',
    title: 'Kätzchen zwischen Gänseblümchen',
    category: 'Katzen',
    tags: ['katze', 'katzen', 'tiere', 'garten', 'blumen', 'gaensebluemchen', 'niedlich'],
    width: 1200,
    height: 900,
    isSvg: false,
    creditLabel: 'Bilderbuch-Illustration',
    dataUrl: catGardenImg,
  },
  {
    id: 'gen-horse-meadow',
    title: 'Pony auf der Sommerblumenwiese',
    category: 'Pferde',
    tags: ['pferd', 'pferde', 'pony', 'tiere', 'wiese', 'blumen', 'sommer', 'natur'],
    width: 1200,
    height: 900,
    isSvg: false,
    creditLabel: 'Bilderbuch-Illustration',
    dataUrl: horseMeadowImg,
  },
  {
    id: 'gen-castle-clouds',
    title: 'Märchenschloss in den Wolken',
    category: 'Schloss',
    tags: ['schloss', 'maerchen', 'fantasie', 'wolken', 'burg', 'himmel', 'blumen'],
    width: 900,
    height: 1200,
    isSvg: false,
    creditLabel: 'Bilderbuch-Illustration',
    dataUrl: castleCloudsImg,
  },
  {
    id: 'gen-space-planet',
    title: 'Ringplanet, Mond und Komet',
    category: 'Weltall',
    tags: ['weltall', 'planet', 'mond', 'sterne', 'komet', 'nacht', 'fantasie'],
    width: 1024,
    height: 1024,
    isSvg: false,
    creditLabel: 'Bilderbuch-Illustration',
    dataUrl: spacePlanetImg,
  },
  {
    id: 'gen-ocean-turtle',
    title: 'Meeresschildkröte im Korallenriff',
    category: 'Meer',
    tags: ['meer', 'schildkroete', 'tiere', 'korallen', 'fische', 'wasser', 'ozean'],
    width: 1200,
    height: 900,
    isSvg: false,
    creditLabel: 'Bilderbuch-Illustration',
    dataUrl: oceanTurtleImg,
  },
  {
    id: 'gen-creative-desk',
    title: 'Kreativ-Schreibtisch mit Skizzenbuch',
    category: 'Natur',
    tags: ['buch', 'skizzenbuch', 'stifte', 'basteln', 'kreativ', 'blaetter', 'aquarell'],
    width: 1280,
    height: 720,
    isSvg: false,
    creditLabel: 'Studio-Foto',
    dataUrl: heroDeskImg,
  },
];

export const IMAGE_CATALOG: CatalogImage[] = [
  ...GENERATED_CATALOG_IMAGES,
  ...VECTOR_ARTWORKS,
];
