import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Loader2, Lock } from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import { NameTracingCanvas, THEME_OPTIONS } from './components/NameTracingCanvas';
import { ILLUSTRATION_OPTIONS } from './components/WorksheetIllustrations';
import type {
  HostContext,
  HostTier,
  IllustrationId,
  LetterScale,
  NameMode,
  PaperSize,
  ThemeId,
  ToastNotice,
  TraceStyle,
} from './types/print';
import {
  DEFAULT_HOST_CONTEXT,
  EXPORT_FALLBACK_TIMEOUT_MS,
  PAPER_CONFIGS,
  createExportRequestId,
  exportSvgStream,
  formatBytes,
  hasReceivedHostInit,
  isStandaloneWindow,
  subscribeExportComplete,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';

const TOOL_SLUG = 'name-tracing-worksheet-maker';
const TOOL_TITLE = 'Name Tracing Worksheet Maker';
const TOOL_SUBTITLE = 'Customize child names, illustrations, tracing lines & themes';
const MAX_BATCH_STUDENTS = 20;

interface WorksheetFormState extends Record<string, unknown> {
  nameMode: NameMode;
  childName: string;
  batchNames: string;
  headerTitle: string;
  promptText: string;
  illustrationId: IllustrationId;
  rowCount: number;
  blankRows: number;
  traceStyle: TraceStyle;
  letterScale: LetterScale;
  paperSize: PaperSize;
  themeId: ThemeId;
}

const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);

const DEFAULT_FORM_STATE: WorksheetFormState = {
  nameMode: 'single',
  childName: 'John Mason',
  batchNames: 'John Mason\nEmma Grace\nLiam Parker',
  headerTitle: 'Name Tracing Practice',
  promptText: 'My name is...',
  illustrationId: 'dinosaur',
  rowCount: 4,
  blankRows: 0,
  traceStyle: 'dotted',
  letterScale: 'auto',
  paperSize: 'letter',
  themeId: 'ink-saver',
};

const VALID_THEME_IDS = new Set<ThemeId>(THEME_OPTIONS.map((option) => option.id));
const VALID_ILLUSTRATION_IDS = new Set<IllustrationId>(
  ILLUSTRATION_OPTIONS.map((option) => option.id)
);
const VALID_TRACE_STYLES = new Set<TraceStyle>(['dotted', 'dashed', 'light-solid']);
const VALID_LETTER_SCALES = new Set<LetterScale>(['auto', 'compact', 'large']);

function getRowRange(illustrationId: IllustrationId): { min: number; max: number } {
  return illustrationId === 'none' ? { min: 4, max: 8 } : { min: 3, max: 6 };
}

function clampRowCount(value: number, illustrationId: IllustrationId): number {
  const { min, max } = getRowRange(illustrationId);
  return Math.max(min, Math.min(max, Math.round(value)));
}

function parseBatchNames(raw: string): string[] {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim().slice(0, 32))
    .filter((line) => line.length > 0)
    .slice(0, MAX_BATCH_STUDENTS);
  return lines.length > 0 ? lines : [''];
}

function sanitizeFormState(
  raw: Record<string, unknown>,
  defaults: WorksheetFormState
): WorksheetFormState {
  const nameMode: NameMode =
    raw.nameMode === 'single' || raw.nameMode === 'batch'
      ? raw.nameMode
      : defaults.nameMode;
  const childName =
    typeof raw.childName === 'string'
      ? raw.childName.slice(0, 32)
      : defaults.childName;
  const batchNames =
    typeof raw.batchNames === 'string'
      ? raw.batchNames.slice(0, 800)
      : defaults.batchNames;
  const headerTitle =
    typeof raw.headerTitle === 'string'
      ? raw.headerTitle.slice(0, 48)
      : defaults.headerTitle;
  const promptText =
    typeof raw.promptText === 'string'
      ? raw.promptText.slice(0, 48)
      : defaults.promptText;
  const illustrationId: IllustrationId =
    typeof raw.illustrationId === 'string' &&
    VALID_ILLUSTRATION_IDS.has(raw.illustrationId as IllustrationId)
      ? (raw.illustrationId as IllustrationId)
      : defaults.illustrationId;
  const rawRowCount =
    typeof raw.rowCount === 'number' && Number.isFinite(raw.rowCount)
      ? raw.rowCount
      : defaults.rowCount;
  const rowCount = clampRowCount(rawRowCount, illustrationId);
  const rawBlankRows =
    typeof raw.blankRows === 'number' && Number.isFinite(raw.blankRows)
      ? Math.round(raw.blankRows)
      : defaults.blankRows;
  const blankRows = Math.max(0, Math.min(2, rawBlankRows));
  const traceStyle: TraceStyle =
    typeof raw.traceStyle === 'string' &&
    VALID_TRACE_STYLES.has(raw.traceStyle as TraceStyle)
      ? (raw.traceStyle as TraceStyle)
      : defaults.traceStyle;
  const letterScale: LetterScale =
    typeof raw.letterScale === 'string' &&
    VALID_LETTER_SCALES.has(raw.letterScale as LetterScale)
      ? (raw.letterScale as LetterScale)
      : defaults.letterScale;
  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;
  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;

  return {
    nameMode,
    childName,
    batchNames,
    headerTitle,
    promptText,
    illustrationId,
    rowCount,
    blankRows,
    traceStyle,
    letterScale,
    paperSize,
    themeId,
  };
}

function toSafeFilename(
  nameMode: NameMode,
  childName: string,
  headerTitle: string,
  pageCount: number
): string {
  const base =
    nameMode === 'single' && childName.trim()
      ? `${childName.trim()}-name-tracing`
      : nameMode === 'batch' && pageCount > 1
        ? `${headerTitle.trim() || TOOL_SLUG}-${pageCount}-students`
        : headerTitle.trim();
  const slug = base
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${slug || TOOL_SLUG}.pdf`;
}

function IllustrationMiniIcon({ id }: { id: IllustrationId }) {
  if (id === 'dinosaur') {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
        <path
          d="M4 16 C6 17 7 15 9 13 C10.5 11.5 13 11.5 14 13 L14.8 7.5 C15.2 5.5 17 4.8 18.8 5.2 C20.3 5.5 21 6.8 20.8 8 C20.5 9.2 19 9.8 17.6 9.5 L17.3 15.8 C17 17.5 15.8 18 14.8 18 L14.8 20 L12.8 20 L12.8 18.2 L9.8 18.2 L9.8 20 L7.8 20 L7.8 18 C5.8 17.8 4.2 17 4 16 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (id === 'unicorn') {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
        <path
          d="M15 8 L19.5 3.5 L17 9.5 M6 14 C6 12.5 8 12.5 11.5 12.5 L12.5 8.5 C13 7 14.5 6.8 16.5 7.5 C18 8 19 9.5 18.5 10.8 C18 11.8 16.5 11.8 15 11.5 L15 19 L13 19 L13 16 L9.5 16 L9.5 19 L7.5 19 L7.5 16 C6.3 15.5 6 14.8 6 14 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (id === 'rocket') {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
        <path
          d="M12 3 C14.8 5.8 16 9.5 15.5 15 L14.5 17.5 L9.5 17.5 L8.5 15 C8 9.5 9.2 5.8 12 3 Z M8.5 13 L5.5 16.5 L6.5 18 L9.2 16.8 M15.5 13 L18.5 16.5 L17.5 18 L14.8 16.8 M10.5 17.5 L12 20.5 L13.5 17.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="10.5" r="1.8" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    );
  }
  if (id === 'bear') {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
        <circle cx="7.5" cy="7.5" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="16.5" cy="7.5" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="12" cy="13" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="10" cy="12" r="0.8" fill="currentColor" />
        <circle cx="14" cy="12" r="0.8" fill="currentColor" />
        <path
          d="M10.5 15.2 C11.2 16 12.8 16 13.5 15.2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
      <line x1="4" y1="7" x2="20" y2="7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <line x1="4" y1="12" x2="20" y2="12" stroke="currentColor" strokeWidth="1.4" strokeDasharray="2.5 2.5" strokeLinecap="round" />
      <line x1="4" y1="17" x2="20" y2="17" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export default function App() {
  const [formState, setFormState] = usePersistedFormState(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizeFormState
  );
  const {
    nameMode,
    childName,
    batchNames,
    headerTitle,
    promptText,
    illustrationId,
    rowCount,
    blankRows,
    traceStyle,
    letterScale,
    paperSize,
    themeId,
  } = formState;

  const studentNames = useMemo(
    () => (nameMode === 'batch' ? parseBatchNames(batchNames) : [childName]),
    [nameMode, batchNames, childName]
  );
  const pageCount = studentNames.length;
  const activeBatchCount = useMemo(
    () =>
      batchNames
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.length > 0).length,
    [batchNames]
  );

  const updateFormField = useCallback(
    <K extends keyof WorksheetFormState>(field: K, value: WorksheetFormState[K]) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const handleSelectIllustration = useCallback(
    (nextId: IllustrationId) => {
      setFormState((prev) => {
        if (prev.illustrationId === nextId) {
          return prev;
        }
        const nextRowCount =
          nextId === 'none' && prev.illustrationId !== 'none' && prev.rowCount === 4
            ? 6
            : clampRowCount(prev.rowCount, nextId);
        return {
          ...prev,
          illustrationId: nextId,
          rowCount: nextRowCount,
        };
      });
    },
    [setFormState]
  );

  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const isExportingRef = useRef(false);
  const activeExportRef = useRef<{
    requestId: string;
    filename: string;
    pageCount: number;
    paperLabel: string;
  } | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const exportRafRef = useRef<number | null>(null);
  const afterPrintCleanupRef = useRef<(() => void) | null>(null);

  const clearExportPending = useCallback(() => {
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
      exportTimerRef.current = null;
    }
    if (exportRafRef.current !== null) {
      window.cancelAnimationFrame(exportRafRef.current);
      exportRafRef.current = null;
    }
    if (afterPrintCleanupRef.current) {
      afterPrintCleanupRef.current();
      afterPrintCleanupRef.current = null;
    }
  }, []);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  // Keep ref array trimmed cleanly when pageCount changes (null-filtering also guards export)
  useEffect(() => {
    svgRefs.current.length = pageCount;
  }, [pageCount]);

  useEffect(() => {
    return () => {
      clearExportPending();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearExportPending]);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const finishExport = useCallback(
    (notice?: Omit<ToastNotice, 'id'>) => {
      clearExportPending();
      activeExportRef.current = null;
      isExportingRef.current = false;
      setIsExporting(false);
      if (notice) {
        showToast(notice);
      }
    },
    [clearExportPending, showToast]
  );

  useEffect(() => {
    return subscribeExportComplete((event) => {
      if (!isExportingRef.current) {
        return;
      }
      const active = activeExportRef.current;
      if (event.requestId && active?.requestId && event.requestId !== active.requestId) {
        return;
      }

      if (event.status === 'error') {
        finishExport({
          tone: 'error',
          title: 'PDF export failed',
          detail:
            event.message ?? 'Unable to generate your vector PDF. Please try again.',
        });
        return;
      }

      if (event.status === 'cancelled') {
        finishExport(
          event.message
            ? {
                tone: 'info',
                title: 'Export cancelled',
                detail: event.message,
              }
            : undefined
        );
        return;
      }

      const pageWord = active?.pageCount === 1 ? 'page' : 'pages';
      finishExport({
        tone: 'success',
        title: 'Vector PDF downloaded',
        detail:
          event.message ??
          (active
            ? `${active.filename} · ${active.pageCount} ${pageWord} · ${active.paperLabel}`
            : 'Your vector PDF is ready.'),
      });
    });
  }, [finishExport]);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const handleReset = useCallback(() => {
    setFormState(DEFAULT_FORM_STATE);
    showToast({
      tone: 'info',
      title: 'Worksheet reset',
      detail: 'Restored default name, Dinosaur art, 4 dotted rows, and Ink Saver theme.',
    });
  }, [setFormState, showToast]);

  const paper = PAPER_CONFIGS[paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const rowOptions = useMemo(() => {
    const { min, max } = getRowRange(illustrationId);
    return Array.from({ length: max - min + 1 }, (_, i) => min + i);
  }, [illustrationId]);

  const handleExport = () => {
    if (isExportingRef.current) {
      return;
    }

    const requestId = createExportRequestId();
    const filename = toSafeFilename(nameMode, childName, headerTitle, pageCount);
    const activePaper = paper;
    const isProTheme = activeTheme.isPro;

    isExportingRef.current = true;
    setIsExporting(true);
    activeExportRef.current = {
      requestId,
      filename,
      pageCount,
      paperLabel: activePaper.shortLabel,
    };

    // Wait two frames so the loading spinner and disabled button paint before synchronous
    // SVG serialization or window.print() runs.
    exportRafRef.current = window.requestAnimationFrame(() => {
      exportRafRef.current = window.requestAnimationFrame(() => {
        exportRafRef.current = null;
        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        let result;
        try {
          const activeRefs = svgRefs.current.slice(0, pageCount);
          result = exportSvgStream(activeRefs, {
            pageSize: activePaper.id,
            widthPt: activePaper.widthPt,
            heightPt: activePaper.heightPt,
            filename,
            isProTheme,
            requestId,
          });
        } catch {
          finishExport({
            tone: 'error',
            title: 'PDF export failed',
            detail: 'Unable to serialize vector sheets for export. Please try again.',
          });
          return;
        }

        // Native bridges may synchronously invoke __PRINTREADY_EXPORT_COMPLETE__ during exportSvgStream.
        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        if (result.pageCount === 0) {
          finishExport({
            tone: 'error',
            title: 'No printable vector sheets found',
            detail: 'Unable to serialize SVG stream from the preview stage.',
          });
          return;
        }

        const sizeLabel = formatBytes(result.totalBytes);
        const proFlag = isProTheme ? 'Pro theme' : 'Free theme';
        const pageWord = result.pageCount === 1 ? 'page' : 'pages';

        const shouldUseDevPdfDownload =
          import.meta.env.DEV &&
          (result.mode === 'standalone' ||
            (result.mode === 'iframe' && !hasReceivedHostInit()));

        if (import.meta.env.DEV && shouldUseDevPdfDownload) {
          void (async () => {
            try {
              const { exportDevVectorPdf } = await import('./utils/devPdfExport');
              const pdfResult = await exportDevVectorPdf(result.payload);
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'success',
                title: 'Vector PDF downloaded',
                detail: `${pdfResult.filename} · ${pdfResult.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${formatBytes(pdfResult.pdfBytes)}`,
              });
            } catch {
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'error',
                title: 'PDF export failed',
                detail: 'Unable to compile your vector PDF in dev mode. Please try again.',
              });
            }
          })();
          return;
        }

        if (result.mode === 'standalone') {
          const completeStandalone = () => {
            finishExport({
              tone: 'success',
              title: 'Vector SVG stream generated',
              detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${proFlag} · ${sizeLabel}`,
            });
          };

          const handleAfterPrint = () => {
            completeStandalone();
          };
          window.addEventListener('afterprint', handleAfterPrint, { once: true });
          afterPrintCleanupRef.current = () => {
            window.removeEventListener('afterprint', handleAfterPrint);
          };

          if (typeof window.print === 'function') {
            window.print();
          }

          exportTimerRef.current = window.setTimeout(() => {
            completeStandalone();
          }, 500);
          return;
        }

        const bridgeTitle =
          result.mode === 'iframe'
            ? 'Sent to PrintReady host'
            : result.mode === 'android'
              ? 'Sent to Android print bridge'
              : 'Sent to iOS print bridge';

        exportTimerRef.current = window.setTimeout(() => {
          finishExport({
            tone: 'info',
            title: bridgeTitle,
            detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${sizeLabel}`,
          });
        }, EXPORT_FALLBACK_TIMEOUT_MS);
      });
    });
  };

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">Paper Size</span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Paper Size Selector (top bar across desktop & mobile) */}
        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      aria-busy={isExporting}
      className="w-full lg:w-auto lg:min-w-[204px] min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 disabled:bg-slate-900/75 disabled:text-white/90 disabled:hover:bg-slate-900/75 disabled:cursor-not-allowed shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {isExporting ? (
        <Loader2 className="w-4 h-4 text-slate-200 shrink-0 animate-spin" aria-hidden="true" />
      ) : showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
      )}
      <span className="truncate">
        {isExporting ? 'Generating PDF...' : 'Download Vector PDF'}
      </span>
    </button>
  );

  const controls = (
    <>
      {/* 1. Student Name(s) */}
      <section aria-labelledby="section-names" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-names" className="text-xs font-semibold text-slate-900">
            1. Student Name(s)
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        {/* Single vs. Classroom Batch Toggle */}
        <div
          role="group"
          aria-label="Worksheet mode"
          className="grid grid-cols-2 gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
        >
          {(
            [
              { id: 'single', label: 'Single Child' },
              { id: 'batch', label: 'Classroom Batch' },
            ] as const
          ).map((modeOption) => {
            const active = nameMode === modeOption.id;
            return (
              <button
                key={modeOption.id}
                type="button"
                aria-pressed={active}
                onClick={() => updateFormField('nameMode', modeOption.id)}
                className={`min-h-[34px] px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  active
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {modeOption.label}
              </button>
            );
          })}
        </div>

        {nameMode === 'single' ? (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="child-name" className="text-xs font-medium text-slate-700">
                Child&apos;s Name
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {childName.length}/32
              </span>
            </div>
            <input
              id="child-name"
              type="text"
              value={childName}
              maxLength={32}
              onChange={(e) => updateFormField('childName', e.target.value)}
              placeholder="John Mason"
              className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
            />
          </div>
        ) : (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="batch-names" className="text-xs font-medium text-slate-700">
                Student Roster (one name per line)
              </label>
              <span className="text-[11px] text-slate-500 font-mono font-tabular">
                {Math.min(activeBatchCount, MAX_BATCH_STUDENTS)}/{MAX_BATCH_STUDENTS} pages
              </span>
            </div>
            <textarea
              id="batch-names"
              rows={4}
              value={batchNames}
              maxLength={800}
              onChange={(e) => updateFormField('batchNames', e.target.value)}
              placeholder={'John Mason\nEmma Grace\nLiam Parker'}
              className="w-full px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors resize-y leading-relaxed"
            />
            <p className="text-[11px] text-slate-500 leading-snug">
              Generates 1 personalized page per line (up to {MAX_BATCH_STUDENTS} students in one PDF).
            </p>
          </div>
        )}
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Header & Illustration */}
      <section aria-labelledby="section-header-art" className="space-y-3.5">
        <h2 id="section-header-art" className="text-xs font-semibold text-slate-900">
          2. Header &amp; Illustration
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="header-title" className="text-xs font-medium text-slate-700">
                Worksheet Title
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {headerTitle.length}/48
              </span>
            </div>
            <input
              id="header-title"
              type="text"
              value={headerTitle}
              maxLength={48}
              onChange={(e) => updateFormField('headerTitle', e.target.value)}
              placeholder="Name Tracing Practice"
              className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="prompt-text" className="text-xs font-medium text-slate-700">
                Prompt Line
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {promptText.length}/48
              </span>
            </div>
            <input
              id="prompt-text"
              type="text"
              value={promptText}
              maxLength={48}
              onChange={(e) => updateFormField('promptText', e.target.value)}
              placeholder="My name is..."
              className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">
            Character Illustration
          </span>
          <div
            role="radiogroup"
            aria-label="Character illustration"
            className="grid grid-cols-5 gap-1.5"
          >
            {ILLUSTRATION_OPTIONS.map((option) => {
              const isSelected = illustrationId === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleSelectIllustration(option.id)}
                  className={`min-h-[54px] px-1.5 py-2 rounded-xl border text-center flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isSelected
                      ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <IllustrationMiniIcon id={option.id} />
                  <span className="text-[11px] font-medium leading-none whitespace-nowrap">
                    {option.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 3. Tracing Guidelines */}
      <section aria-labelledby="section-guidelines" className="space-y-3.5">
        <h2 id="section-guidelines" className="text-xs font-semibold text-slate-900">
          3. Tracing Guidelines
        </h2>

        {/* Row Count */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-700">Practice Rows</span>
            <span className="text-[11px] text-slate-500 font-tabular">
              {rowCount} {rowCount === 1 ? 'row' : 'rows'}
            </span>
          </div>
          <div
            role="group"
            aria-label="Practice rows"
            className="flex items-center gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
          >
            {rowOptions.map((count) => {
              const active = rowCount === count;
              return (
                <button
                  key={count}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateFormField('rowCount', count)}
                  className={`flex-1 min-h-[32px] py-1 rounded-lg text-xs font-medium font-tabular transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {count}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tracing Style */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">Tracing Style</span>
          <div
            role="group"
            aria-label="Tracing style"
            className="grid grid-cols-3 gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
          >
            {(
              [
                { id: 'dotted', label: 'Dotted' },
                { id: 'dashed', label: 'Dashed' },
                { id: 'light-solid', label: 'Light Solid' },
              ] as const
            ).map((styleOption) => {
              const active = traceStyle === styleOption.id;
              return (
                <button
                  key={styleOption.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateFormField('traceStyle', styleOption.id)}
                  className={`min-h-[32px] px-2 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {styleOption.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Independent Blank Rows & Letter Height */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-slate-700 block">
              Blank Practice Rows
            </span>
            <div
              role="group"
              aria-label="Blank independent practice rows"
              className="grid grid-cols-3 gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
            >
              {([0, 1, 2] as const).map((blankCount) => {
                const active = blankRows === blankCount;
                return (
                  <button
                    key={blankCount}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateFormField('blankRows', blankCount)}
                    className={`min-h-[32px] py-1 rounded-lg text-xs font-medium font-tabular whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                      active
                        ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {blankCount === 0 ? 'None' : String(blankCount)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-slate-700 block">
              Letter Size
            </span>
            <div
              role="group"
              aria-label="Letter size"
              className="grid grid-cols-3 gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
            >
              {(
                [
                  { id: 'compact', label: 'Small' },
                  { id: 'auto', label: 'Std' },
                  { id: 'large', label: 'Large' },
                ] as const
              ).map((sizeOpt) => {
                const active = letterScale === sizeOpt.id;
                return (
                  <button
                    key={sizeOpt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateFormField('letterScale', sizeOpt.id)}
                    className={`min-h-[32px] py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                      active
                        ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {sizeOpt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 4. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            4. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                {/* Left Swatch Preview Tile */}
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2 id="print-guide-heading" className="text-sm font-semibold text-slate-900">
          Print &amp; Classroom Tips
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · 24–32 lb (90–120 gsm) bright white paper
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% Scale
          </strong>
          Select &ldquo;Actual Size&rdquo; in your PDF viewer so primary handwriting line heights
          and 36 pt safe margins stay true for little hands.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Make It Reusable
          </strong>
          Slip printed worksheets into clear dry-erase pockets or laminate them for daily
          practice with fine-tip dry-erase markers.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Ink-Saving &amp; Batch Packets
          </strong>
          Use Ink Saver for coloring-book line art on everyday copy paper, or switch to
          Classroom Batch to export up to 20 students at once.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle={TOOL_TITLE}
      toolSubtitle={TOOL_SUBTITLE}
      paper={paper}
      pageCount={pageCount}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <NameTracingCanvas
          studentNames={studentNames}
          headerTitle={headerTitle}
          promptText={promptText}
          illustrationId={illustrationId}
          rowCount={rowCount}
          blankRows={blankRows}
          traceStyle={traceStyle}
          letterScale={letterScale}
          paper={paper}
          themeId={themeId}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
