import {
  DiBootstrap,
  DiCss3,
  DiGit,
  DiHtml5,
  DiJavascript1,
  DiLaravel,
  DiMysql,
  DiPhp,
  DiPhotoshop,
  DiSymfony,
} from 'react-icons/di'
import {
  SiCplusplus,
  SiDiagramsdotnet,
  SiDocker,
  SiGithub,
  SiLaragon,
  SiPhpmyadmin,
  SiPwa,
  SiReact,
  SiSharp,
  SiTailwindcss,
  SiVite,
  SiXampp,
} from 'react-icons/si'
import { TbBrandReactNative, TbDatabaseCog } from 'react-icons/tb'
import { VscVscode } from 'react-icons/vsc'
import { cn } from '../lib/styles'

const icons = {
  html5: DiHtml5,
  css3: DiCss3,
  javascript: DiJavascript1,
  php: DiPhp,
  mysql: DiMysql,
  git: DiGit,
  github: SiGithub,
  docker: SiDocker,
  laravel: DiLaravel,
  symfony: DiSymfony,
  react: SiReact,
  'react-native': TbBrandReactNative,
  bootstrap: DiBootstrap,
  tailwind: SiTailwindcss,
  laragon: SiLaragon,
  xampp: SiXampp,
  phpmyadmin: SiPhpmyadmin,
  drawio: SiDiagramsdotnet,
  workbench: TbDatabaseCog,
  photoshop: DiPhotoshop,
  vscode: VscVscode,
  cpp: SiCplusplus,
  csharp: SiSharp,
  vite: SiVite,
  pwa: SiPwa,
}

/**
 * Couleurs officielles des marques : [thème clair, thème sombre].
 * La variante sombre éclaircit les logos trop foncés pour rester lisibles
 * sur le fond nuit (GitHub, Symfony, CSS, MySQL…).
 */
const colors = {
  html5: ['#e34f26', '#f16529'],
  css3: ['#1572b6', '#5aa7e0'],
  javascript: ['#d6b800', '#f7df1e'],
  php: ['#777bb4', '#a4a7e8'],
  mysql: ['#4479a1', '#7fb2d1'],
  git: ['#f05032', '#f4715a'],
  github: ['#181717', '#f5f5f5'],
  docker: ['#2496ed', '#4fb0f5'],
  laravel: ['#ff2d20', '#ff6b5f'],
  symfony: ['#000000', '#ffffff'],
  react: ['#61dafb', '#61dafb'],
  'react-native': ['#61dafb', '#61dafb'],
  bootstrap: ['#7952b3', '#a98cd8'],
  tailwind: ['#06b6d4', '#22d3ee'],
  laragon: ['#0e83cd', '#4aaee8'],
  xampp: ['#fb7a24', '#fb7a24'],
  phpmyadmin: ['#6c78af', '#a3add8'],
  drawio: ['#f08705', '#f6a63a'],
  workbench: ['#4479a1', '#7fb2d1'],
  photoshop: ['#31a8ff', '#31a8ff'],
  vscode: ['#007acc', '#3796d6'],
  cpp: ['#00599c', '#5b9fd6'],
  csharp: ['#239120', '#6fbf73'],
  vite: ['#646cff', '#9a9dff'],
  pwa: ['#5a0fc8', '#a78bfa'],
}

/** Couleurs de marque exposées à l'extérieur (logo GitHub, WhatsApp…). */
export const brandColors = Object.fromEntries(
  Object.entries(colors).map(([key, [light, dark]]) => [key, { light, dark }]),
)

/** Variables CSS lues par `.brand-icon` (voir index.css) pour suivre le thème. */
export function brandStyle(name) {
  const pair = colors[name]
  if (!pair) return undefined
  return { '--brand': pair[0], '--brand-dark': pair[1] }
}

const monograms = {
  cpp: 'C++',
  csharp: 'C#',
  vite: 'V',
  pwa: 'PWA',
}

/** Icône d'une technologie, dans sa vraie couleur de marque. */
export default function TechIcon({ name, colored = false, className, style }) {
  const Icon = icons[name]

  if (Icon) {
    return (
      <Icon
        aria-hidden="true"
        className={cn('shrink-0', colored && 'brand-icon', className)}
        style={{ ...(colored ? brandStyle(name) : null), ...style }}
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-grid shrink-0 place-items-center rounded-[3px] text-[0.58em] font-black leading-none',
        colored && 'brand-icon',
        className,
      )}
      style={{ ...(colored ? brandStyle(name) : null), ...style }}
    >
      {monograms[name] ?? '•'}
    </span>
  )
}
