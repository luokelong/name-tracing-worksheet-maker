import React from 'react';
import type {
  HostTier,
  IllustrationId,
  LetterScale,
  PaperConfig,
  ThemeId,
  ThemeOption,
  TraceStyle,
} from '../types/print';
import {
  WorksheetIllustration,
  type IllustrationPalette,
} from './WorksheetIllustrations';
import { layoutTracingText } from '../utils/tracingFont';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Black & white coloring-ready line art for everyday printing',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#1E293B]', 'bg-[#94A3B8]'],
  },
  {
    id: 'dino-blue',
    name: 'Dino Blue',
    description: 'Classic royal blue banner with coral & sky illustration',
    isPro: true,
    swatchClasses: ['bg-[#145CA0]', 'bg-[#E88267]', 'bg-[#3D83B8]'],
  },
  {
    id: 'pastel-rainbow',
    name: 'Pastel Rainbow',
    description: 'Periwinkle banner with color-coded primary guidelines',
    isPro: true,
    swatchClasses: ['bg-[#6A7FDB]', 'bg-[#F3A6B8]', 'bg-[#5DA982]'],
  },
  {
    id: 'warm-coral',
    name: 'Warm Coral',
    description: 'Warm ivory paper with terracotta banner & teal accents',
    isPro: true,
    swatchClasses: ['bg-[#FFFDF8]', 'bg-[#D96B52]', 'bg-[#3A8E8C]'],
  },
];

interface WorksheetThemePalette {
  pageFill: string;
  headerBgFill: string | null;
  headerBorderStroke: string | null;
  headerTextFill: string;
  promptTextFill: string;
  topLineStroke: string;
  midLineStroke: string;
  baseLineStroke: string;
  traceStroke: string;
  lightSolidStroke: string;
  footerMutedFill: string;
  illustration: IllustrationPalette;
}

const THEME_PALETTES: Record<ThemeId, WorksheetThemePalette> = {
  'ink-saver': {
    pageFill: '#FFFFFF',
    headerBgFill: null,
    headerBorderStroke: '#1E293B',
    headerTextFill: '#111827',
    promptTextFill: '#111827',
    topLineStroke: '#1F2937',
    midLineStroke: '#6B7280',
    baseLineStroke: '#1F2937',
    traceStroke: '#4B5563',
    lightSolidStroke: '#C5CDD6',
    footerMutedFill: '#9CA3AF',
    illustration: {
      isInkSaver: true,
      bodyFill: '#FFFFFF',
      secondaryFill: '#FFFFFF',
      accentFill: '#FFFFFF',
      highlightFill: '#FFFFFF',
      cheekFill: '#FFFFFF',
      detailStroke: '#1F2937',
      inkStroke: '#1F2937',
    },
  },
  'dino-blue': {
    pageFill: '#FFFFFF',
    headerBgFill: '#145CA0',
    headerBorderStroke: null,
    headerTextFill: '#FFFFFF',
    promptTextFill: '#145CA0',
    topLineStroke: '#111827',
    midLineStroke: '#526071',
    baseLineStroke: '#111827',
    traceStroke: '#374151',
    lightSolidStroke: '#BCC8D6',
    footerMutedFill: '#94A3B8',
    illustration: {
      isInkSaver: false,
      bodyFill: '#E88267',
      secondaryFill: '#3D83B8',
      accentFill: '#F4C15D',
      highlightFill: '#FFF5F0',
      cheekFill: '#F6A995',
      detailStroke: '#2B2422',
      inkStroke: '#2B2422',
    },
  },
  'pastel-rainbow': {
    pageFill: '#FFFFFF',
    headerBgFill: '#6A7FDB',
    headerBorderStroke: null,
    headerTextFill: '#FFFFFF',
    promptTextFill: '#5B6EC9',
    topLineStroke: '#5A9BD5',
    midLineStroke: '#E48989',
    baseLineStroke: '#5DA982',
    traceStroke: '#525F7F',
    lightSolidStroke: '#C8D0E4',
    footerMutedFill: '#94A3B8',
    illustration: {
      isInkSaver: false,
      bodyFill: '#F3A6B8',
      secondaryFill: '#7BC5AE',
      accentFill: '#F6CE6E',
      highlightFill: '#FFF8FA',
      cheekFill: '#F08CA4',
      detailStroke: '#393E56',
      inkStroke: '#393E56',
    },
  },
  'warm-coral': {
    pageFill: '#FFFDF8',
    headerBgFill: '#D96B52',
    headerBorderStroke: null,
    headerTextFill: '#FFFDF8',
    promptTextFill: '#B64F38',
    topLineStroke: '#463730',
    midLineStroke: '#9A8478',
    baseLineStroke: '#463730',
    traceStroke: '#5C4B43',
    lightSolidStroke: '#D5C6BC',
    footerMutedFill: '#A39287',
    illustration: {
      isInkSaver: false,
      bodyFill: '#E59B5D',
      secondaryFill: '#3A8E8C',
      accentFill: '#D96B52',
      highlightFill: '#FFF7EC',
      cheekFill: '#EA8D79',
      detailStroke: '#382B24',
      inkStroke: '#382B24',
    },
  },
};

function getHeaderFontSize(text: string): number {
  const len = text.trim().length;
  if (len > 36) return 19;
  if (len > 28) return 22;
  if (len > 22) return 25;
  return 27;
}

function getPromptFontSize(text: string): number {
  const len = text.trim().length;
  if (len > 34) return 18;
  if (len > 24) return 21;
  return 25;
}

export interface NameTracingCanvasProps {
  studentNames: string[];
  headerTitle: string;
  promptText: string;
  illustrationId: IllustrationId;
  rowCount: number;
  blankRows: number;
  traceStyle: TraceStyle;
  letterScale: LetterScale;
  paper: PaperConfig;
  themeId: ThemeId;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

export function NameTracingCanvas({
  studentNames,
  headerTitle,
  promptText,
  illustrationId,
  rowCount,
  blankRows,
  traceStyle,
  letterScale,
  paper,
  themeId,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: NameTracingCanvasProps) {
  const palette = THEME_PALETTES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt, heightPt, marginPt } = paper;
  const innerX = marginPt;
  const innerY = marginPt;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;
  const centerX = widthPt / 2;

  const pages = studentNames.length > 0 ? studentNames : [''];
  const pageCount = pages.length;
  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  const cleanHeader = headerTitle.trim();
  const cleanPrompt = promptText.trim();
  const hasIllustration = illustrationId !== 'none';

  // Vertical layout inside the 36pt safe margin
  const headerY = innerY;
  const headerH = cleanHeader ? 62 : 0;

  let cursorY = headerY + headerH;

  // Illustration zone scales cleanly when users add more rows
  const illustrationH = hasIllustration
    ? rowCount <= 4
      ? 196
      : rowCount === 5
        ? 162
        : 132
    : 0;
  const illustrationTopY = cursorY + (hasIllustration ? 14 : 0);
  if (hasIllustration) {
    cursorY = illustrationTopY + illustrationH;
  }

  // Prompt heading ("My name is...")
  const promptBaselineY = cleanPrompt
    ? cursorY + (hasIllustration ? 30 : 42)
    : cursorY;
  if (cleanPrompt) {
    cursorY = promptBaselineY + 24;
  } else {
    cursorY += hasIllustration ? 20 : 28;
  }

  const footerBaselineY = innerY + innerH - 4;
  const writingTopY = cursorY;
  const writingBottomY = footerBaselineY - 24;
  const availableWritingH = Math.max(160, writingBottomY - writingTopY);

  // Target row cap height based on LetterScale so letters ALWAYS align to top/mid/base rules
  const maxRowHeightByScale: Record<LetterScale, number> = {
    compact: 48,
    auto: 62,
    large: 70,
  };
  const gapFactor = 0.44;
  const totalHeightFactor = rowCount + Math.max(0, rowCount - 1) * gapFactor;
  const fittedRowH = availableWritingH / totalHeightFactor;
  const rowH = Math.max(36, Math.min(maxRowHeightByScale[letterScale], fittedRowH));
  const naturalStackH = rowH * totalHeightFactor;

  // Distribute modest extra room cleanly between rows when using Compact or fewer rows
  const extraSpace = Math.max(0, availableWritingH - naturalStackH);
  const rowGap =
    rowCount > 1
      ? Math.min(rowH * 0.72, rowH * gapFactor + extraSpace / (rowCount + 1))
      : 0;
  const finalStackH = rowCount * rowH + Math.max(0, rowCount - 1) * rowGap;
  const firstRowY = writingTopY + Math.max(0, (availableWritingH - finalStackH) * 0.28);

  const rowInsetX = 12;
  const rowX = innerX + rowInsetX;
  const rowW = innerW - rowInsetX * 2;
  const clampedBlankRows = Math.max(0, Math.min(blankRows, rowCount));
  const tracedRowCount = rowCount - clampedBlankRows;

  // Tracing stroke styling (physical points, independent of horizontal auto-fit!)
  const strokeColor =
    traceStyle === 'light-solid' ? palette.lightSolidStroke : palette.traceStroke;
  const strokeWidthPt =
    traceStyle === 'light-solid'
      ? Math.max(1.8, Math.min(2.6, rowH * 0.04))
      : traceStyle === 'dashed'
        ? Math.max(1.35, Math.min(1.85, rowH * 0.028))
        : Math.max(1.45, Math.min(1.95, rowH * 0.03));
  const strokeDasharray =
    traceStyle === 'dotted'
      ? '0.7 3.7'
      : traceStyle === 'dashed'
        ? '4.4 3.6'
        : undefined;

  const fontFamilySans = '"Helvetica", Arial, sans-serif';

  return (
    <>
      {pages.map((studentName, pageIndex) => {
        const pageNumber = pageIndex + 1;
        const displayStudent = studentName.trim();
        const ariaLabel = displayStudent
          ? `${cleanHeader || 'Name Tracing Practice'} for ${displayStudent} - Page ${pageNumber} of ${pageCount}`
          : `${cleanHeader || 'Name Tracing Practice'} - Page ${pageNumber} of ${pageCount}`;

        return (
          <div
            key={`${paper.id}-${pageNumber}`}
            className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
          >
            <svg
              ref={(el) => onRegisterSvg(pageIndex, el)}
              xmlns="http://www.w3.org/2000/svg"
              width={widthPt}
              height={heightPt}
              viewBox={`0 0 ${widthPt} ${heightPt}`}
              preserveAspectRatio="xMidYMid meet"
              className="w-full h-auto block"
              role="img"
              aria-label={ariaLabel}
            >
              {/* Full-bleed flat paper background */}
              <rect
                x={0}
                y={0}
                width={widthPt}
                height={heightPt}
                fill={palette.pageFill}
              />

              {/* Top Banner Header (inside 36pt safe margins) */}
              {cleanHeader ? (
                <g>
                  {palette.headerBgFill ? (
                    <rect
                      x={innerX}
                      y={headerY}
                      width={innerW}
                      height={headerH}
                      rx={6}
                      fill={palette.headerBgFill}
                    />
                  ) : palette.headerBorderStroke ? (
                    <>
                      <rect
                        x={innerX}
                        y={headerY}
                        width={innerW}
                        height={headerH}
                        rx={6}
                        fill="none"
                        stroke={palette.headerBorderStroke}
                        strokeWidth={1.5}
                      />
                    </>
                  ) : null}

                  <text
                    x={centerX}
                    y={headerY + headerH / 2 + 1}
                    fill={palette.headerTextFill}
                    fontFamily={fontFamilySans}
                    fontSize={getHeaderFontSize(cleanHeader)}
                    fontWeight={700}
                    textAnchor="middle"
                    dominantBaseline="central"
                  >
                    {cleanHeader}
                  </text>
                </g>
              ) : null}

              {/* Centered Pure-Vector Character Illustration */}
              {hasIllustration ? (
                <WorksheetIllustration
                  illustrationId={illustrationId}
                  x={innerX + 24}
                  y={illustrationTopY}
                  width={innerW - 48}
                  height={illustrationH}
                  palette={palette.illustration}
                />
              ) : null}

              {/* Prompt Heading ("My name is...") */}
              {cleanPrompt ? (
                <text
                  x={centerX}
                  y={promptBaselineY}
                  fill={palette.promptTextFill}
                  fontFamily={fontFamilySans}
                  fontSize={getPromptFontSize(cleanPrompt)}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {cleanPrompt}
                </text>
              ) : null}

              {/* Primary Handwriting Tracing Rows */}
              {Array.from({ length: rowCount }, (_, rowIndex) => {
                const rowY = firstRowY + rowIndex * (rowH + rowGap);
                const midY = rowY + rowH / 2;
                const baseY = rowY + rowH;
                const isTracedRow = rowIndex < tracedRowCount && displayStudent.length > 0;

                const layout = isTracedRow
                  ? layoutTracingText(
                      displayStudent,
                      rowX,
                      rowW,
                      rowY,
                      rowH,
                      1,
                      'center'
                    )
                  : null;

                return (
                  <g key={rowIndex}>
                    {/* Top Solid Line */}
                    <line
                      x1={rowX}
                      y1={rowY}
                      x2={rowX + rowW}
                      y2={rowY}
                      stroke={palette.topLineStroke}
                      strokeWidth={1.35}
                    />

                    {/* Middle Dashed Guideline */}
                    <line
                      x1={rowX}
                      y1={midY}
                      x2={rowX + rowW}
                      y2={midY}
                      stroke={palette.midLineStroke}
                      strokeWidth={0.95}
                      strokeDasharray="5 4"
                    />

                    {/* Bottom Solid Baseline */}
                    <line
                      x1={rowX}
                      y1={baseY}
                      x2={rowX + rowW}
                      y2={baseY}
                      stroke={palette.baseLineStroke}
                      strokeWidth={1.35}
                    />

                    {/* Single-Stroke Vector Tracing Letters */}
                    {layout ? (
                      <g>
                        {layout.items.map((item) =>
                          item.scaledPaths.length > 0 ? (
                            item.scaledPaths.map((pathD, pIdx) => (
                              <path
                                key={`${item.key}-${pIdx}`}
                                d={pathD}
                                fill="none"
                                stroke={strokeColor}
                                strokeWidth={strokeWidthPt}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeDasharray={strokeDasharray}
                              />
                            ))
                          ) : item.fallbackChar ? (
                            <text
                              key={item.key}
                              x={item.xPt + item.widthPt / 2}
                              y={baseY}
                              fill={
                                traceStyle === 'light-solid'
                                  ? palette.lightSolidStroke
                                  : 'none'
                              }
                              stroke={
                                traceStyle === 'light-solid' ? 'none' : strokeColor
                              }
                              strokeWidth={
                                traceStyle === 'light-solid' ? 0 : 1.15
                              }
                              strokeDasharray={strokeDasharray}
                              fontFamily={fontFamilySans}
                              fontSize={Math.round(rowH * 1.15)}
                              fontWeight={400}
                              textAnchor="middle"
                              dominantBaseline="alphabetic"
                            >
                              {item.fallbackChar}
                            </text>
                          ) : null
                        )}
                      </g>
                    ) : null}
                  </g>
                );
              })}

              {/* Conditional Centered Watermark (Free theme on Free tier ONLY) */}
              {showFreeWatermark ? (
                <text
                  x={centerX}
                  y={footerBaselineY}
                  fill={palette.footerMutedFill}
                  fontFamily={fontFamilySans}
                  fontSize={8}
                  fontWeight={400}
                  letterSpacing={0.4}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  PrintReadyTool.com
                </text>
              ) : null}

              {/* Subtle Right-Aligned Page Indicator for Multi-Page Batch Packets */}
              {pageCount > 1 ? (
                <text
                  x={rowX + rowW}
                  y={footerBaselineY}
                  fill={palette.footerMutedFill}
                  fontFamily={fontFamilySans}
                  fontSize={8}
                  fontWeight={400}
                  textAnchor="end"
                  dominantBaseline="alphabetic"
                >
                  {`Page ${pageNumber} of ${pageCount}`}
                </text>
              ) : null}
            </svg>
          </div>
        );
      })}
    </>
  );
}
