import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

/** #01 棱镜脉波 (Prism Pulse) — crisp monochrome geometric line brand mark for 赛脉 · HackRadar */
export function HackRadarLogo(props: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" {...props}>
      <polygon
        points="20,4 34,12 34,28 20,36 6,28 6,12"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <polyline
        points="11,21 16,21 19,14 22.5,26 25.5,20 29,20"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconSearch(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <circle cx="7.25" cy="7.25" r="4.75" />
      <path d="M10.75 10.75L14 14" />
    </svg>
  );
}

export function IconX(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true" {...props}>
      <path d="M4 4l8 8M12 4l-8 8" />
    </svg>
  );
}

export function IconExternalLink(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M6.5 3.5H3.5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-3" />
      <path d="M9.5 2.5h4v4" />
      <path d="M7.5 8.5l6-6" />
    </svg>
  );
}

export function IconLink(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M6.75 9.25l2.5-2.5" />
      <path d="M5.25 10.75l-1.5 1.5a2.12 2.12 0 1 1-3-3l1.5-1.5" />
      <path d="M10.75 5.25l1.5-1.5a2.12 2.12 0 1 1 3 3l-1.5 1.5" />
    </svg>
  );
}

export function IconCheck(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M3.25 8.5l3 3 6.5-6.75" />
    </svg>
  );
}

export function IconCards(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="2" y="2.5" width="5.25" height="4.75" rx="1" />
      <rect x="8.75" y="2.5" width="5.25" height="4.75" rx="1" />
      <rect x="2" y="8.75" width="5.25" height="4.75" rx="1" />
      <rect x="8.75" y="8.75" width="5.25" height="4.75" rx="1" />
    </svg>
  );
}

export function IconTable(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="2" y="2.5" width="12" height="11" rx="1.2" />
      <path d="M2 6h12M2 9.75h12M6.25 6v7.5" />
    </svg>
  );
}

export function IconBookmark(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M4 2.75A.75.75 0 0 1 4.75 2h6.5a.75.75 0 0 1 .75.75v11.1a.25.25 0 0 1-.4.2L8 11.25l-3.6 2.8a.25.25 0 0 1-.4-.2V2.75Z" />
    </svg>
  );
}

export function IconChevronDown(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M4.5 6.25L8 9.75l3.5-3.5" />
    </svg>
  );
}

export function IconRotateCcw(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M3 6.5V3h3.5" />
      <path d="M3.2 6.5a5 5 0 1 1 .8 5.2" />
    </svg>
  );
}

export function IconAlertCircle(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <circle cx="8" cy="8" r="6" />
      <path d="M8 5.25v3.25" />
      <circle cx="8" cy="11" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconSun(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <circle cx="8" cy="8" r="2.75" />
      <path d="M8 1.75v1.5M8 12.75v1.5M1.75 8h1.5M12.75 8h1.5M3.6 3.6l1.05 1.05M11.35 11.35l1.05 1.05M12.4 3.6l-1.05 1.05M4.65 11.35L3.6 12.4" />
    </svg>
  );
}

export function IconMoon(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M13.25 9.85A5.5 5.5 0 0 1 6.15 2.75a5.5 5.5 0 1 0 7.1 7.1Z" />
    </svg>
  );
}

export function IconCompass(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <circle cx="8" cy="8" r="6" />
      <polygon points="10.4,5.6 9.1,9.1 5.6,10.4 6.9,6.9" fill="currentColor" fillOpacity="0.2" />
    </svg>
  );
}

export function IconActivity(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M1.75 8.5h2.5l1.6-4.5 2.8 8 1.75-4.5h3.85" />
    </svg>
  );
}

export function IconTrophy(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M4.5 2.5h7v4a3.5 3.5 0 0 1-7 0v-4Z" />
      <path d="M4.5 4H2.75a1.25 1.25 0 0 0 0 2.5H4.5M11.5 4h1.75a1.25 1.25 0 0 1 0 2.5H11.5" />
      <path d="M8 10v3M5.5 13.5h5" />
    </svg>
  );
}

export function IconCalendar(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="2.25" y="3.25" width="11.5" height="10.5" rx="1.5" />
      <path d="M5.25 2v2.5M10.75 2v2.5M2.25 6.5h11.5" />
    </svg>
  );
}

export function IconKanban(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="2" y="2.5" width="3.2" height="11" rx="0.8" />
      <rect x="6.4" y="2.5" width="3.2" height="7.5" rx="0.8" />
      <rect x="10.8" y="2.5" width="3.2" height="9.25" rx="0.8" />
    </svg>
  );
}

export function IconFlame(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M8.5 2c.2 2.2-1.2 3.3-2 4.3-.7.9-1.25 1.8-1.25 3.1a3.75 3.75 0 0 0 7.5 0c0-1.9-1.15-3.35-2.1-4.35-.15 1.05-.8 1.55-1.3 1.75.45-1.35.15-3.25-.85-4.8Z" fill="currentColor" fillOpacity="0.2" />
    </svg>
  );
}

export function IconArrowRight(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M3.5 8h9M9 4.5L12.5 8 9 11.5" />
    </svg>
  );
}

export function IconGift(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="2.25" y="6.25" width="11.5" height="2.75" rx="0.5" />
      <path d="M3.5 9v4.75h9V9M8 6.25v7.5" />
      <path d="M8 6.25H5.75a1.5 1.5 0 1 1 0-3C7.25 3.25 8 6.25 8 6.25ZM8 6.25h2.25a1.5 1.5 0 1 0 0-3C8.75 3.25 8 6.25 8 6.25Z" />
    </svg>
  );
}

export function IconScale(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M8 2.5v11M4.5 13.5h7M3 5.25h10" />
      <path d="M3.75 5.25L2 9.25h3.5l-1.75-4ZM12.25 5.25L10.5 9.25H14l-1.75-4Z" />
    </svg>
  );
}

export function IconDownload(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M8 2.5v7.5M5.25 7.25L8 10l2.75-2.75" />
      <path d="M2.5 11.5v1.75h11V11.5" />
    </svg>
  );
}

export function IconGraduationCap(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M1.5 6.25L8 3l6.5 3.25L8 9.5 1.5 6.25Z" />
      <path d="M4 7.75v3.5c0 1.1 1.8 2 4 2s4-.9 4-2v-3.5" />
      <path d="M14.5 6.5v3.5" />
    </svg>
  );
}

export function IconChevronLeft(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M10 3.5L5.5 8 10 12.5" />
    </svg>
  );
}

export function IconChevronRight(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M6 3.5L10.5 8 6 12.5" />
    </svg>
  );
}

export function IconUpload(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M8 10V2.5M5.25 5.25L8 2.5l2.75 2.75" />
      <path d="M2.5 11.5v1.75h11V11.5" />
    </svg>
  );
}

export function IconCode(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M5.25 4.5L2 8l3.25 3.5M10.75 4.5L14 8l-3.25 3.5M9.25 3.25L6.75 12.75" />
    </svg>
  );
}
