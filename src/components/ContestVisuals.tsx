import { memo, useState, type ReactNode } from 'react';
import type { ContestCategory } from '../shared/schema';

export interface BrandMeta {
  key: string;
  label: string;
  shortLabel: string;
  accent: string;
  coverGradient: string;
  badgeBg: string;
  isFlagship: boolean;
  renderMark: (className?: string) => ReactNode;
}

function makeMark(svgContent: ReactNode) {
  return (className = 'w-4 h-4') => (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      {svgContent}
    </svg>
  );
}

export const BRAND_REGISTRY: Record<string, BrandMeta> = {
  huawei: {
    key: 'huawei',
    label: '华为开发者联盟',
    shortLabel: '华为',
    accent: '#F43F5E',
    coverGradient: 'linear-gradient(135deg, #3b0a1a 0%, #881337 48%, #1e1b4b 100%)',
    badgeBg: 'linear-gradient(135deg, #e11d48, #be123c)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <path d="M12 18V7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M12 18L6.5 9.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M12 18L17.5 9.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M12 18L4 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
        <path d="M12 18L20 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
      </>
    ),
  },
  harmonyos: {
    key: 'harmonyos',
    label: 'HarmonyOS 鸿蒙',
    shortLabel: '鸿蒙',
    accent: '#38BDF8',
    coverGradient: 'linear-gradient(135deg, #082f49 0%, #1d4ed8 52%, #312e81 100%)',
    badgeBg: 'linear-gradient(135deg, #0284c7, #2563eb)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <circle cx="12" cy="11" r="5.5" stroke="currentColor" strokeWidth="2.2" />
        <path d="M7.5 18.5h9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="12" cy="11" r="1.8" fill="currentColor" />
      </>
    ),
  },
  alibaba: {
    key: 'alibaba',
    label: '阿里云 / 天池',
    shortLabel: '阿里云',
    accent: '#FB923C',
    coverGradient: 'linear-gradient(135deg, #431407 0%, #c2410c 50%, #1e293b 100%)',
    badgeBg: 'linear-gradient(135deg, #f97316, #ea580c)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <path d="M6.5 8.5L3.5 12l3 3.5M17.5 8.5l3 3.5-3 3.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M9.5 12h5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      </>
    ),
  },
  modelscope: {
    key: 'modelscope',
    label: '魔搭 ModelScope',
    shortLabel: '魔搭社区',
    accent: '#A78BFA',
    coverGradient: 'linear-gradient(135deg, #1e1b4b 0%, #6d28d9 52%, #0e7490 100%)',
    badgeBg: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <polygon points="12,3.5 19.5,7.8 19.5,16.2 12,20.5 4.5,16.2 4.5,7.8" stroke="currentColor" strokeWidth="1.9" fill="currentColor" fillOpacity="0.16" />
        <circle cx="12" cy="12" r="2.5" fill="currentColor" />
      </>
    ),
  },
  tencent: {
    key: 'tencent',
    label: '腾讯 / 腾讯云',
    shortLabel: '腾讯',
    accent: '#38BDF8',
    coverGradient: 'linear-gradient(135deg, #0c4a6e 0%, #0284c7 48%, #1e1b4b 100%)',
    badgeBg: 'linear-gradient(135deg, #0ea5e9, #2563eb)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <path d="M7.5 17.5h9.5a3.5 3.5 0 0 0 .4-6.98A5 5 0 0 0 7.7 9.4 3.5 3.5 0 0 0 7.5 17.5Z" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.16" />
        <path d="M10 12.5l2-2 2 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  bytedance: {
    key: 'bytedance',
    label: '字节跳动 / 火山引擎',
    shortLabel: '字节/火山',
    accent: '#22D3EE',
    coverGradient: 'linear-gradient(135deg, #083344 0%, #1d4ed8 55%, #0f172a 100%)',
    badgeBg: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <rect x="4" y="10" width="2.8" height="8" rx="1.2" fill="currentColor" />
        <rect x="8.8" y="6" width="2.8" height="12" rx="1.2" fill="currentColor" opacity="0.9" />
        <rect x="13.6" y="8.5" width="2.8" height="9.5" rx="1.2" fill="currentColor" opacity="0.85" />
        <rect x="18.4" y="5" width="2.8" height="13" rx="1.2" fill="currentColor" />
      </>
    ),
  },
  baidu: {
    key: 'baidu',
    label: '百度 / 飞桨文心',
    shortLabel: '百度',
    accent: '#60A5FA',
    coverGradient: 'linear-gradient(135deg, #172554 0%, #1d4ed8 55%, #4c1d95 100%)',
    badgeBg: 'linear-gradient(135deg, #2563eb, #4f46e5)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <circle cx="8" cy="8.5" r="2" fill="currentColor" />
        <circle cx="16" cy="8.5" r="2" fill="currentColor" />
        <circle cx="5.5" cy="13" r="1.8" fill="currentColor" opacity="0.85" />
        <circle cx="18.5" cy="13" r="1.8" fill="currentColor" opacity="0.85" />
        <path d="M8.5 16.5c0-2.1 1.6-3.5 3.5-3.5s3.5 1.4 3.5 3.5c0 1.3-1.2 2.2-3.5 2.2s-3.5-.9-3.5-2.2Z" fill="currentColor" />
      </>
    ),
  },
  ant: {
    key: 'ant',
    label: '蚂蚁集团 / OceanBase',
    shortLabel: '蚂蚁集团',
    accent: '#38BDF8',
    coverGradient: 'linear-gradient(135deg, #0f172a 0%, #0369a1 52%, #0d9488 100%)',
    badgeBg: 'linear-gradient(135deg, #0284c7, #14b8a6)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <circle cx="12" cy="12" r="7.5" stroke="currentColor" strokeWidth="2" />
        <path d="M8.5 12.5c1.5-2.5 5.5-2.5 7 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="9.5" cy="9.2" r="1.2" fill="currentColor" />
        <circle cx="14.5" cy="9.2" r="1.2" fill="currentColor" />
      </>
    ),
  },
  xiaomi: {
    key: 'xiaomi',
    label: '小米澎湃 OS / Vela',
    shortLabel: '小米',
    accent: '#FB923C',
    coverGradient: 'linear-gradient(135deg, #431407 0%, #ea580c 52%, #1e1b4b 100%)',
    badgeBg: 'linear-gradient(135deg, #f97316, #f59e0b)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <rect x="4" y="5" width="16" height="14" rx="4" stroke="currentColor" strokeWidth="2" />
        <path d="M8 15V9.5h4.2a1.8 1.8 0 0 1 1.8 1.8V15M11 11.5V15M16.5 9.5V15" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      </>
    ),
  },
  oppo: {
    key: 'oppo',
    label: 'OPPO ColorOS',
    shortLabel: 'OPPO',
    accent: '#34D399',
    coverGradient: 'linear-gradient(135deg, #064e3b 0%, #059669 52%, #0f172a 100%)',
    badgeBg: 'linear-gradient(135deg, #10b981, #059669)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <rect x="4.5" y="7" width="15" height="10" rx="5" stroke="currentColor" strokeWidth="2.3" />
        <circle cx="12" cy="12" r="2" fill="currentColor" />
      </>
    ),
  },
  vivo: {
    key: 'vivo',
    label: 'vivo 蓝河 BlueOS',
    shortLabel: 'vivo',
    accent: '#60A5FA',
    coverGradient: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 52%, #083344 100%)',
    badgeBg: 'linear-gradient(135deg, #3b82f6, #06b6d4)',
    isFlagship: true,
    renderMark: makeMark(
      <path d="M5.5 7.5L12 17.5L18.5 7.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    ),
  },
  iflytek: {
    key: 'iflytek',
    label: '科大讯飞 1024',
    shortLabel: '科大讯飞',
    accent: '#38BDF8',
    coverGradient: 'linear-gradient(135deg, #0c4a6e 0%, #2563eb 52%, #312e81 100%)',
    badgeBg: 'linear-gradient(135deg, #0ea5e9, #4f46e5)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <path d="M5 13.5c2-4.5 4.5-6.5 7-6.5s5 2 7 6.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M8 16c1.5-2.5 2.7-3.5 4-3.5s2.5 1 4 3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="12" cy="17.5" r="1.4" fill="currentColor" />
      </>
    ),
  },
  zhipu: {
    key: 'zhipu',
    label: '智谱 AI / GLM',
    shortLabel: '智谱 AI',
    accent: '#818CF8',
    coverGradient: 'linear-gradient(135deg, #1e1b4b 0%, #4338ca 52%, #0f172a 100%)',
    badgeBg: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <path d="M6 7h12L6 17h12" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="18" cy="7" r="1.5" fill="currentColor" />
      </>
    ),
  },
  minimax: {
    key: 'minimax',
    label: 'MiniMax',
    shortLabel: 'MiniMax',
    accent: '#FB7185',
    coverGradient: 'linear-gradient(135deg, #4c0519 0%, #be123c 48%, #4338ca 100%)',
    badgeBg: 'linear-gradient(135deg, #f43f5e, #8b5cf6)',
    isFlagship: true,
    renderMark: makeMark(
      <path d="M4.5 16.5V8l4.5 5.5L13.5 8l4.5 5.5 1.5-2V16.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    ),
  },
  kimi: {
    key: 'kimi',
    label: 'Kimi / 月之暗面',
    shortLabel: 'Kimi',
    accent: '#A5B4FC',
    coverGradient: 'linear-gradient(135deg, #0f172a 0%, #3730a3 52%, #0e7490 100%)',
    badgeBg: 'linear-gradient(135deg, #4f46e5, #06b6d4)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <path d="M16.5 14.8A6.5 6.5 0 1 1 9.2 7.5a5 5 0 0 0 7.3 7.3Z" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.2" />
        <circle cx="16.5" cy="7.5" r="1.5" fill="currentColor" />
      </>
    ),
  },
  meituan: {
    key: 'meituan',
    label: '美团 / 京东云',
    shortLabel: '美团/京东',
    accent: '#FBBF24',
    coverGradient: 'linear-gradient(135deg, #451a03 0%, #b45309 50%, #1e293b 100%)',
    badgeBg: 'linear-gradient(135deg, #f59e0b, #ea580c)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <path d="M5.5 16.5V8.5L12 13l6.5-4.5v8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  bilibili: {
    key: 'bilibili',
    label: 'B站技术社区',
    shortLabel: 'B站',
    accent: '#F472B6',
    coverGradient: 'linear-gradient(135deg, #500724 0%, #db2777 52%, #1e3a8a 100%)',
    badgeBg: 'linear-gradient(135deg, #ec4899, #0ea5e9)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <rect x="4" y="7" width="16" height="11.5" rx="3" stroke="currentColor" strokeWidth="2" />
        <path d="M8.5 4.5l2.5 2.5M15.5 4.5L13 7M9 12v2M15 12v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </>
    ),
  },
  horizon: {
    key: 'horizon',
    label: '地平线 / 机器人生态',
    shortLabel: '地平线',
    accent: '#34D399',
    coverGradient: 'linear-gradient(135deg, #064e3b 0%, #0d9488 50%, #1e1b4b 100%)',
    badgeBg: 'linear-gradient(135deg, #14b8a6, #0284c7)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <circle cx="12" cy="12" r="7" stroke="currentColor" strokeWidth="1.9" />
        <path d="M4.5 13.5h15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="12" cy="9.5" r="2" fill="currentColor" />
      </>
    ),
  },
  datawhale: {
    key: 'datawhale',
    label: 'Datawhale 开源',
    shortLabel: 'Datawhale',
    accent: '#38BDF8',
    coverGradient: 'linear-gradient(135deg, #082f49 0%, #0369a1 52%, #134e4a 100%)',
    badgeBg: 'linear-gradient(135deg, #0284c7, #10b981)',
    isFlagship: false,
    renderMark: makeMark(
      <>
        <path d="M4.5 14c2-4.5 6.5-6.5 11-5 2.5.8 4 2.6 4 4.8 0 2.5-2.5 4.2-6 4.2H7.5c-2 0-3-1.5-3-4Z" stroke="currentColor" strokeWidth="1.9" fill="currentColor" fillOpacity="0.16" />
        <circle cx="15" cy="12" r="1.2" fill="currentColor" />
      </>
    ),
  },
  juejin: {
    key: 'juejin',
    label: '稀土掘金',
    shortLabel: '掘金',
    accent: '#38BDF8',
    coverGradient: 'linear-gradient(135deg, #0f172a 0%, #1d4ed8 55%, #0284c7 100%)',
    badgeBg: 'linear-gradient(135deg, #2563eb, #0ea5e9)',
    isFlagship: false,
    renderMark: makeMark(
      <>
        <path d="M12 5.5L17.5 10 12 14.5 6.5 10 12 5.5Z" fill="currentColor" />
        <path d="M6.5 14.5L12 19l5.5-4.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  segmentfault: {
    key: 'segmentfault',
    label: 'SegmentFault 思否',
    shortLabel: '思否',
    accent: '#34D399',
    coverGradient: 'linear-gradient(135deg, #022c22 0%, #047857 52%, #1e293b 100%)',
    badgeBg: 'linear-gradient(135deg, #10b981, #047857)',
    isFlagship: false,
    renderMark: makeMark(
      <path d="M15.5 7.5H10a2.5 2.5 0 0 0 0 5h4a2.5 2.5 0 0 1 0 5H8.5" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
    ),
  },
  openharmony: {
    key: 'openharmony',
    label: 'OpenHarmony 开源鸿蒙',
    shortLabel: 'OpenHarmony',
    accent: '#38BDF8',
    coverGradient: 'linear-gradient(135deg, #082f49 0%, #0284c7 52%, #3730a3 100%)',
    badgeBg: 'linear-gradient(135deg, #0ea5e9, #6366f1)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <circle cx="12" cy="12" r="7" stroke="currentColor" strokeWidth="2" strokeDasharray="16 6" />
        <circle cx="12" cy="12" r="2.6" fill="currentColor" />
      </>
    ),
  },
  openeuler: {
    key: 'openeuler',
    label: 'openEuler 开源社区',
    shortLabel: 'openEuler',
    accent: '#818CF8',
    coverGradient: 'linear-gradient(135deg, #1e1b4b 0%, #3730a3 52%, #0f172a 100%)',
    badgeBg: 'linear-gradient(135deg, #4f46e5, #0ea5e9)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <polygon points="12,4 19,8 19,16 12,20 5,16 5,8" stroke="currentColor" strokeWidth="1.9" />
        <path d="M9 12h6M12 9v6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      </>
    ),
  },
  google: {
    key: 'google',
    label: 'Google / Gemini',
    shortLabel: 'Google',
    accent: '#60A5FA',
    coverGradient: 'linear-gradient(135deg, #172554 0%, #2563eb 38%, #db2777 74%, #d97706 100%)',
    badgeBg: 'linear-gradient(135deg, #3b82f6, #ec4899, #f59e0b)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <path d="M12 4.5l2.2 5.3L19.5 12l-5.3 2.2L12 19.5l-2.2-5.3L4.5 12l5.3-2.2L12 4.5Z" fill="currentColor" />
      </>
    ),
  },
  aws: {
    key: 'aws',
    label: 'AWS 亚马逊云',
    shortLabel: 'AWS',
    accent: '#FBBF24',
    coverGradient: 'linear-gradient(135deg, #1c1917 0%, #92400e 52%, #0f172a 100%)',
    badgeBg: 'linear-gradient(135deg, #f59e0b, #ea580c)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <path d="M6 13.5c3.5 2.8 8.5 2.8 12 0" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M16 12.5l2.5 1-.7 2.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M7.5 9.5L10 6l2 3.5L14 6l2.5 3.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  microsoft: {
    key: 'microsoft',
    label: 'Microsoft Azure',
    shortLabel: 'Microsoft',
    accent: '#38BDF8',
    coverGradient: 'linear-gradient(135deg, #0c4a6e 0%, #1d4ed8 52%, #064e3b 100%)',
    badgeBg: 'linear-gradient(135deg, #0ea5e9, #10b981)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <rect x="4.5" y="4.5" width="6.5" height="6.5" rx="1" fill="currentColor" />
        <rect x="13" y="4.5" width="6.5" height="6.5" rx="1" fill="currentColor" opacity="0.85" />
        <rect x="4.5" y="13" width="6.5" height="6.5" rx="1" fill="currentColor" opacity="0.85" />
        <rect x="13" y="13" width="6.5" height="6.5" rx="1" fill="currentColor" />
      </>
    ),
  },
  nvidia: {
    key: 'nvidia',
    label: 'NVIDIA 英伟达',
    shortLabel: 'NVIDIA',
    accent: '#A3E635',
    coverGradient: 'linear-gradient(135deg, #0f172a 0%, #365314 52%, #064e3b 100%)',
    badgeBg: 'linear-gradient(135deg, #65a30d, #10b981)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <path d="M4.5 12c2.2-3.5 5-5 7.5-5s5.3 1.5 7.5 5c-2.2 3.5-5 5-7.5 5s-5.3-1.5-7.5-5Z" stroke="currentColor" strokeWidth="2" />
        <circle cx="12" cy="12" r="2.6" fill="currentColor" />
      </>
    ),
  },
  github: {
    key: 'github',
    label: 'GitHub',
    shortLabel: 'GitHub',
    accent: '#C084FC',
    coverGradient: 'linear-gradient(135deg, #0f172a 0%, #3b0764 52%, #1e293b 100%)',
    badgeBg: 'linear-gradient(135deg, #6366f1, #9333ea)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <circle cx="12" cy="12" r="7.5" stroke="currentColor" strokeWidth="2" />
        <path d="M9.5 10l-2 2 2 2M14.5 10l2 2-2 2" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  cloudflare: {
    key: 'cloudflare',
    label: 'Cloudflare',
    shortLabel: 'Cloudflare',
    accent: '#FB923C',
    coverGradient: 'linear-gradient(135deg, #431407 0%, #ea580c 52%, #7c2d12 100%)',
    badgeBg: 'linear-gradient(135deg, #f97316, #fbbf24)',
    isFlagship: true,
    renderMark: makeMark(
      <path d="M6.5 16.5h11.2a2.8 2.8 0 0 0 .3-5.58A4.6 4.6 0 0 0 9.1 9.3a3.6 3.6 0 0 0-2.6 7.2Z" fill="currentColor" fillOpacity="0.24" stroke="currentColor" strokeWidth="2" />
    ),
  },
  anthropic: {
    key: 'anthropic',
    label: 'Anthropic Claude',
    shortLabel: 'Anthropic',
    accent: '#FDBA74',
    coverGradient: 'linear-gradient(135deg, #292524 0%, #9a3412 52%, #1e1b4b 100%)',
    badgeBg: 'linear-gradient(135deg, #ea580c, #d97706)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <path d="M7 18L11.5 6h1.6L17.5 18M9 14h6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  huggingface: {
    key: 'huggingface',
    label: 'Hugging Face',
    shortLabel: 'HuggingFace',
    accent: '#FDE047',
    coverGradient: 'linear-gradient(135deg, #422006 0%, #ca8a04 52%, #1e1b4b 100%)',
    badgeBg: 'linear-gradient(135deg, #eab308, #f97316)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <circle cx="12" cy="12" r="7.5" stroke="currentColor" strokeWidth="2" />
        <circle cx="9.5" cy="10.5" r="1.2" fill="currentColor" />
        <circle cx="14.5" cy="10.5" r="1.2" fill="currentColor" />
        <path d="M8.8 14.2c1 1.5 5.4 1.5 6.4 0" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      </>
    ),
  },
  meta: {
    key: 'meta',
    label: 'Meta / Llama',
    shortLabel: 'Meta',
    accent: '#60A5FA',
    coverGradient: 'linear-gradient(135deg, #172554 0%, #2563eb 52%, #6d28d9 100%)',
    badgeBg: 'linear-gradient(135deg, #2563eb, #7c3aed)',
    isFlagship: true,
    renderMark: makeMark(
      <path d="M6 15.5c0-3.5 2-7 4-7 1.8 0 2.5 2.2 4 4.5 1.2 1.8 2 2.5 3 2.5 1.4 0 2-1.2 2-3 0-2.5-1.5-4-3.2-4-1.5 0-2.8 1.5-3.8 3.2-1 1.8-2.3 3.8-4 3.8-1.2 0-2-.8-2-2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    ),
  },
  devpost: {
    key: 'devpost',
    label: 'Devpost Global',
    shortLabel: 'Devpost',
    accent: '#2DD4BF',
    coverGradient: 'linear-gradient(135deg, #042f2e 0%, #0f766e 52%, #1e3a8a 100%)',
    badgeBg: 'linear-gradient(135deg, #0d9488, #0284c7)',
    isFlagship: false,
    renderMark: makeMark(
      <>
        <polygon points="6.5,5 17.5,5 21,12 17.5,19 6.5,19 3,12" stroke="currentColor" strokeWidth="1.9" fill="currentColor" fillOpacity="0.14" />
        <path d="M9.5 8.8h2.5a3.2 3.2 0 0 1 0 6.4H9.5V8.8Z" stroke="currentColor" strokeWidth="1.9" />
      </>
    ),
  },
  lablab: {
    key: 'lablab',
    label: 'lablab.ai',
    shortLabel: 'lablab.ai',
    accent: '#C084FC',
    coverGradient: 'linear-gradient(135deg, #2e1065 0%, #7e22ce 52%, #be185d 100%)',
    badgeBg: 'linear-gradient(135deg, #9333ea, #ec4899)',
    isFlagship: false,
    renderMark: makeMark(
      <>
        <path d="M9.5 5h5M10.5 5v4.5L6.2 17a1.5 1.5 0 0 0 1.3 2.2h9a1.5 1.5 0 0 0 1.3-2.2l-4.3-7.5V5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  ethglobal: {
    key: 'ethglobal',
    label: 'ETHGlobal',
    shortLabel: 'ETHGlobal',
    accent: '#A78BFA',
    coverGradient: 'linear-gradient(135deg, #1e1b4b 0%, #5b21b6 52%, #0e7490 100%)',
    badgeBg: 'linear-gradient(135deg, #7c3aed, #2563eb)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <polygon points="12,3.5 17.5,12 12,15.5 6.5,12" stroke="currentColor" strokeWidth="1.8" fill="currentColor" fillOpacity="0.2" />
        <path d="M6.5 13.8L12 20.5l5.5-6.7" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </>
    ),
  },
  solana: {
    key: 'solana',
    label: 'Solana / Colosseum',
    shortLabel: 'Solana',
    accent: '#34D399',
    coverGradient: 'linear-gradient(135deg, #064e3b 0%, #6d28d9 56%, #0f172a 100%)',
    badgeBg: 'linear-gradient(135deg, #10b981, #8b5cf6)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <path d="M6 8h10l2-2H8L6 8ZM18 12H8l-2 2h10l2-2ZM6 18h10l2-2H8l-2 2Z" fill="currentColor" />
      </>
    ),
  },
  linux: {
    key: 'linux',
    label: 'Linux Foundation / CNCF',
    shortLabel: 'CNCF/LF',
    accent: '#38BDF8',
    coverGradient: 'linear-gradient(135deg, #0f172a 0%, #0369a1 52%, #312e81 100%)',
    badgeBg: 'linear-gradient(135deg, #0284c7, #4f46e5)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <rect x="4.5" y="4.5" width="15" height="15" rx="3" stroke="currentColor" strokeWidth="2" />
        <path d="M9 9v6h6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  atlassian: {
    key: 'atlassian',
    label: 'Atlassian',
    shortLabel: 'Atlassian',
    accent: '#60A5FA',
    coverGradient: 'linear-gradient(135deg, #172554 0%, #1d4ed8 55%, #0c4a6e 100%)',
    badgeBg: 'linear-gradient(135deg, #2563eb, #0284c7)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <path d="M8.5 18.5c-1.8 0-2.7-1.4-2-3l3-6.2c.4-.8 1.4-.8 1.8 0l2 4.2-2.2 5H8.5Z" fill="currentColor" opacity="0.78" />
        <path d="M13 18.5h4.2c1 0 1.6-1 1.2-1.9L13.6 6.2c-.5-1-1.9-1-2.4 0l-.8 1.7 2.6 10.6Z" fill="currentColor" />
      </>
    ),
  },
  twilio: {
    key: 'twilio',
    label: 'Twilio',
    shortLabel: 'Twilio',
    accent: '#FB7185',
    coverGradient: 'linear-gradient(135deg, #4c0519 0%, #e11d48 52%, #1e1b4b 100%)',
    badgeBg: 'linear-gradient(135deg, #f43f5e, #e11d48)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <circle cx="12" cy="12" r="7.5" stroke="currentColor" strokeWidth="2.1" />
        <circle cx="9.6" cy="9.6" r="1.4" fill="currentColor" />
        <circle cx="14.4" cy="9.6" r="1.4" fill="currentColor" />
        <circle cx="9.6" cy="14.4" r="1.4" fill="currentColor" />
        <circle cx="14.4" cy="14.4" r="1.4" fill="currentColor" />
      </>
    ),
  },
  pico: {
    key: 'pico',
    label: 'PICO XR',
    shortLabel: 'PICO',
    accent: '#22D3EE',
    coverGradient: 'linear-gradient(135deg, #083344 0%, #0284c7 52%, #4c1d95 100%)',
    badgeBg: 'linear-gradient(135deg, #06b6d4, #6366f1)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <rect x="4" y="7.5" width="16" height="9" rx="4.5" stroke="currentColor" strokeWidth="2" />
        <circle cx="9.5" cy="12" r="1.8" fill="currentColor" />
        <circle cx="14.5" cy="12" r="1.8" fill="currentColor" />
      </>
    ),
  },
  cvpr: {
    key: 'cvpr',
    label: 'CVPR Workshop',
    shortLabel: 'CVPR',
    accent: '#38BDF8',
    coverGradient: 'linear-gradient(135deg, #082f49 0%, #0369a1 50%, #312e81 100%)',
    badgeBg: 'linear-gradient(135deg, #0284c7, #4f46e5)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <path d="M3.5 12c2.2-4 5.3-6 8.5-6s6.3 2 8.5 6c-2.2 4-5.3 6-8.5 6s-6.3-2-8.5-6Z" stroke="currentColor" strokeWidth="1.9" />
        <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.9" />
        <circle cx="12" cy="12" r="1" fill="currentColor" />
      </>
    ),
  },
  iccv: {
    key: 'iccv',
    label: 'ICCV Workshop',
    shortLabel: 'ICCV',
    accent: '#818CF8',
    coverGradient: 'linear-gradient(135deg, #1e1b4b 0%, #3730a3 50%, #0c4a6e 100%)',
    badgeBg: 'linear-gradient(135deg, #4f46e5, #0284c7)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <rect x="4.5" y="4.5" width="15" height="15" stroke="currentColor" strokeWidth="1.9" />
        <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
        <path d="M12 4.5v3.5M12 16v3.5M4.5 12H8M16 12h3.5" stroke="currentColor" strokeWidth="1.6" />
      </>
    ),
  },
  eccv: {
    key: 'eccv',
    label: 'ECCV Workshop',
    shortLabel: 'ECCV',
    accent: '#2DD4BF',
    coverGradient: 'linear-gradient(135deg, #042f2e 0%, #0f766e 50%, #1e3a8a 100%)',
    badgeBg: 'linear-gradient(135deg, #0d9488, #2563eb)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <polygon points="12,4 20,8.5 20,15.5 12,20 4,15.5 4,8.5" stroke="currentColor" strokeWidth="1.9" />
        <path d="M12 4v16M4 8.5l8 4.5 8-4.5" stroke="currentColor" strokeWidth="1.5" opacity="0.8" />
      </>
    ),
  },
  neurips: {
    key: 'neurips',
    label: 'NeurIPS Competition',
    shortLabel: 'NeurIPS',
    accent: '#C084FC',
    coverGradient: 'linear-gradient(135deg, #2e1065 0%, #6d28d9 52%, #0f172a 100%)',
    badgeBg: 'linear-gradient(135deg, #7c3aed, #a855f7)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <circle cx="6.5" cy="7" r="2" fill="currentColor" />
        <circle cx="17.5" cy="7" r="2" fill="currentColor" />
        <circle cx="12" cy="12" r="2.4" fill="currentColor" />
        <circle cx="6.5" cy="17" r="2" fill="currentColor" />
        <circle cx="17.5" cy="17" r="2" fill="currentColor" />
        <path d="M8 8l2.5 2.5M16 8l-2.5 2.5M8 16l2.5-2.5M16 16l-2.5-2.5" stroke="currentColor" strokeWidth="1.6" />
      </>
    ),
  },
  icml: {
    key: 'icml',
    label: 'ICML Workshop',
    shortLabel: 'ICML',
    accent: '#60A5FA',
    coverGradient: 'linear-gradient(135deg, #172554 0%, #1d4ed8 52%, #3b0764 100%)',
    badgeBg: 'linear-gradient(135deg, #2563eb, #7c3aed)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <path d="M5 17V7l4.5 5L14 7l5 10" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  iclr: {
    key: 'iclr',
    label: 'ICLR Workshop',
    shortLabel: 'ICLR',
    accent: '#A78BFA',
    coverGradient: 'linear-gradient(135deg, #1e1b4b 0%, #5b21b6 50%, #0e7490 100%)',
    badgeBg: 'linear-gradient(135deg, #6366f1, #06b6d4)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <rect x="4.5" y="6" width="15" height="3.2" stroke="currentColor" strokeWidth="1.7" />
        <rect x="4.5" y="10.4" width="15" height="3.2" stroke="currentColor" strokeWidth="1.7" />
        <rect x="4.5" y="14.8" width="15" height="3.2" stroke="currentColor" strokeWidth="1.7" />
      </>
    ),
  },
  icra: {
    key: 'icra',
    label: 'ICRA Robotics',
    shortLabel: 'ICRA',
    accent: '#34D399',
    coverGradient: 'linear-gradient(135deg, #022c22 0%, #047857 52%, #0c4a6e 100%)',
    badgeBg: 'linear-gradient(135deg, #10b981, #0284c7)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <circle cx="8" cy="17" r="2.2" stroke="currentColor" strokeWidth="1.9" />
        <circle cx="16" cy="17" r="2.2" stroke="currentColor" strokeWidth="1.9" />
        <path d="M8 14.8L11.5 9l4.5 2.5M11.5 9l2-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  iros: {
    key: 'iros',
    label: 'IROS Robotics',
    shortLabel: 'IROS',
    accent: '#22D3EE',
    coverGradient: 'linear-gradient(135deg, #083344 0%, #0e7490 52%, #1e1b4b 100%)',
    badgeBg: 'linear-gradient(135deg, #06b6d4, #4f46e5)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <rect x="5" y="6" width="14" height="10" stroke="currentColor" strokeWidth="1.9" />
        <circle cx="9.5" cy="11" r="1.4" fill="currentColor" />
        <circle cx="14.5" cy="11" r="1.4" fill="currentColor" />
        <path d="M12 3.5V6M8.5 19h7" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      </>
    ),
  },
  corl: {
    key: 'corl',
    label: 'CoRL Robot Learning',
    shortLabel: 'CoRL',
    accent: '#FBBF24',
    coverGradient: 'linear-gradient(135deg, #451a03 0%, #b45309 50%, #0f172a 100%)',
    badgeBg: 'linear-gradient(135deg, #f59e0b, #10b981)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <path d="M6 16.5l4-9 4 6 4-7" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="18" cy="6.5" r="1.8" fill="currentColor" />
      </>
    ),
  },
  siggraph: {
    key: 'siggraph',
    label: 'SIGGRAPH',
    shortLabel: 'SIGGRAPH',
    accent: '#F472B6',
    coverGradient: 'linear-gradient(135deg, #500724 0%, #be185d 48%, #4c1d95 100%)',
    badgeBg: 'linear-gradient(135deg, #ec4899, #8b5cf6)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <polygon points="12,4 20,18 4,18" stroke="currentColor" strokeWidth="1.9" />
        <polygon points="12,9.5 16.5,18 7.5,18" fill="currentColor" fillOpacity="0.28" />
      </>
    ),
  },
  miccai: {
    key: 'miccai',
    label: 'MICCAI Medical AI',
    shortLabel: 'MICCAI',
    accent: '#FB7185',
    coverGradient: 'linear-gradient(135deg, #4c0519 0%, #9f1239 50%, #0f172a 100%)',
    badgeBg: 'linear-gradient(135deg, #f43f5e, #0ea5e9)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        <rect x="4" y="4" width="16" height="16" stroke="currentColor" strokeWidth="1.5" opacity="0.55" />
      </>
    ),
  },
  acmmm: {
    key: 'acmmm',
    label: 'ACM MM',
    shortLabel: 'ACM MM',
    accent: '#F97316',
    coverGradient: 'linear-gradient(135deg, #431407 0%, #c2410c 50%, #312e81 100%)',
    badgeBg: 'linear-gradient(135deg, #f97316, #6366f1)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <polygon points="8.5,6.5 18.5,12 8.5,17.5" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.2" />
      </>
    ),
  },
  acl: {
    key: 'acl',
    label: 'ACL / EMNLP',
    shortLabel: 'ACL',
    accent: '#38BDF8',
    coverGradient: 'linear-gradient(135deg, #0c4a6e 0%, #1d4ed8 52%, #0f172a 100%)',
    badgeBg: 'linear-gradient(135deg, #0284c7, #6366f1)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <path d="M5 7h14M5 12h10M5 17h12" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
      </>
    ),
  },
  kaggle: {
    key: 'kaggle',
    label: 'Kaggle Research',
    shortLabel: 'Kaggle',
    accent: '#38BDF8',
    coverGradient: 'linear-gradient(135deg, #082f49 0%, #0284c7 52%, #0f172a 100%)',
    badgeBg: 'linear-gradient(135deg, #0ea5e9, #0284c7)',
    isFlagship: true,
    renderMark: makeMark(
      <path d="M7.5 5v14M16.5 6l-6.5 6 7 7" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
    ),
  },
  evalai: {
    key: 'evalai',
    label: 'EvalAI',
    shortLabel: 'EvalAI',
    accent: '#A78BFA',
    coverGradient: 'linear-gradient(135deg, #1e1b4b 0%, #4338ca 52%, #0f172a 100%)',
    badgeBg: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    isFlagship: false,
    renderMark: makeMark(
      <>
        <path d="M6 12l4 4 8-8" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  codabench: {
    key: 'codabench',
    label: 'CodaBench',
    shortLabel: 'CodaBench',
    accent: '#34D399',
    coverGradient: 'linear-gradient(135deg, #022c22 0%, #0f766e 52%, #1e293b 100%)',
    badgeBg: 'linear-gradient(135deg, #10b981, #0d9488)',
    isFlagship: false,
    renderMark: makeMark(
      <>
        <path d="M9 7L4.5 12 9 17M15 7l4.5 5L15 17" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  opendrivelab: {
    key: 'opendrivelab',
    label: 'OpenDriveLab',
    shortLabel: 'OpenDriveLab',
    accent: '#38BDF8',
    coverGradient: 'linear-gradient(135deg, #082f49 0%, #1d4ed8 50%, #0f766e 100%)',
    badgeBg: 'linear-gradient(135deg, #0ea5e9, #10b981)',
    isFlagship: true,
    renderMark: makeMark(
      <>
        <circle cx="12" cy="12" r="7.5" stroke="currentColor" strokeWidth="2" />
        <path d="M6.5 14.5L12 6.5l5.5 8" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  generic: {
    key: 'generic',
    label: '开源与开发者社区',
    shortLabel: '开发者社区',
    accent: '#818CF8',
    coverGradient: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 48%, #0f172a 100%)',
    badgeBg: 'linear-gradient(135deg, #6366f1, #0ea5e9)',
    isFlagship: false,
    renderMark: makeMark(
      <>
        <path d="M12 4.5L18.5 8.2v7.6L12 19.5l-6.5-3.7V8.2L12 4.5Z" stroke="currentColor" strokeWidth="1.9" fill="currentColor" fillOpacity="0.16" />
        <circle cx="12" cy="12" r="2.2" fill="currentColor" />
      </>
    ),
  },
};

const CATEGORY_FALLBACK_GRADIENT: Record<ContestCategory, string> = {
  hackathon: 'linear-gradient(135deg, #4c0519 0%, #9d174d 46%, #78350f 100%)',
  'harmony-eco': 'linear-gradient(135deg, #082f49 0%, #1d4ed8 50%, #312e81 100%)',
  'ai-llm': 'linear-gradient(135deg, #1e1b4b 0%, #6d28d9 48%, #0e7490 100%)',
  'cloud-opensource': 'linear-gradient(135deg, #022c22 0%, #047857 50%, #0c4a6e 100%)',
  'hardware-iot': 'linear-gradient(135deg, #451a03 0%, #b45309 48%, #881337 100%)',
  'security-web3': 'linear-gradient(135deg, #1e1b4b 0%, #0f766e 52%, #0f172a 100%)',
};

export function getBrandMeta(brandKey?: string): BrandMeta {
  if (brandKey && BRAND_REGISTRY[brandKey]) {
    return BRAND_REGISTRY[brandKey];
  }
  return BRAND_REGISTRY.generic;
}

export const BrandLogoBadge = memo(function BrandLogoBadge({
  brandKey,
  organizerLogo,
  size = 'md',
  className = '',
}: {
  brandKey?: string;
  organizerLogo?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const [logoFailed, setLogoFailed] = useState(false);
  const meta = getBrandMeta(brandKey);

  const sizeClass =
    size === 'xs'
      ? 'w-5 h-5 rounded-[2px]'
      : size === 'sm'
        ? 'w-6 h-6 rounded-[2px]'
        : size === 'lg'
          ? 'w-9 h-9 rounded-[2px]'
          : 'w-7 h-7 rounded-[2px]';

  const iconClass =
    size === 'xs'
      ? 'w-3 h-3'
      : size === 'sm'
        ? 'w-3.5 h-3.5'
        : size === 'lg'
          ? 'w-5 h-5'
          : 'w-4 h-4';

  if (organizerLogo && !logoFailed) {
    return (
      <span
        className={`inline-flex items-center justify-center shrink-0 overflow-hidden bg-white/95 border border-white/60 shadow-sm ${sizeClass} ${className}`}
      >
        <img
          src={organizerLogo}
          alt={meta.shortLabel}
          loading="lazy"
          onError={() => setLogoFailed(true)}
          className="w-full h-full object-contain p-0.5"
        />
      </span>
    );
  }

  return (
    <span
      style={{ background: meta.badgeBg }}
      className={`inline-flex items-center justify-center shrink-0 text-white border border-white/30 shadow-[0_2px_10px_rgba(0,0,0,0.28)] ${sizeClass} ${className}`}
    >
      {meta.renderMark(iconClass)}
    </span>
  );
});

export const ContestCoverBanner = memo(function ContestCoverBanner({
  coverImage,
  brandKey,
  category,
  title,
  heightClass = 'h-[96px]',
  children,
}: {
  coverImage?: string;
  brandKey?: string;
  category: ContestCategory;
  title: string;
  heightClass?: string;
  children?: ReactNode;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const meta = getBrandMeta(brandKey);
  const showRealImage = Boolean(coverImage) && !imgFailed;
  const fallbackBg =
    meta.key === 'generic' ? CATEGORY_FALLBACK_GRADIENT[category] : meta.coverGradient;

  return (
    <div
      className={`relative w-full overflow-hidden shrink-0 select-none ${heightClass}`}
      style={{ background: fallbackBg }}
    >
      {showRealImage ? (
        <>
          <img
            src={coverImage}
            alt={title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {/* Rich readability scrim over real cover photography */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-slate-950/55" />
        </>
      ) : (
        <>
          {/* Subtle tech dot/grid pattern */}
          <div
            className="absolute inset-0 opacity-[0.18]"
            style={{
              backgroundImage:
                'radial-gradient(rgba(255,255,255,0.65) 1px, transparent 1px)',
              backgroundSize: '14px 14px',
            }}
          />
          {/* Glowing aurora highlight orb */}
          <div
            className="absolute -right-8 -top-10 w-40 h-40 rounded-full blur-2xl opacity-55"
            style={{ background: meta.accent }}
          />
          <div className="absolute -left-8 -bottom-10 w-36 h-36 rounded-full blur-2xl opacity-35 bg-sky-400" />
          {/* Large subtle watermark brand emblem */}
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-white/[0.14] pointer-events-none">
            {meta.renderMark('w-20 h-20')}
          </div>
          {/* Bottom readability scrim */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-slate-950/25" />
        </>
      )}

      {children}
    </div>
  );
});
