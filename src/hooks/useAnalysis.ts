import { useCallback, useEffect, useRef, useState } from 'react';
import { getTranslations } from '../i18n';
import {
  analyzeMedicalRecords,
  clearAnalysisCache,
} from '../services/geminiService';
import type {
  Language,
  MedicalReport,
  TabId,
  UploadedRecordFile,
} from '../types/medical';
import {
  DEBOUNCE_DELAY_MS,
  LOADING_STEP_INTERVAL_MS,
  MAX_FILES,
  RATE_LIMIT_MS,
} from '../utils/constants';
import { prepareUploadedFile } from '../utils/imageCompress';
import { sanitizeText, toSafeErrorMessage } from '../utils/sanitize';
import { validateAnalysisInput, validateFileList } from '../utils/validation';

export interface UseAnalysisReturn {
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  files: UploadedRecordFile[];
  notes: string;
  setNotes: (value: string) => void;
  report: MedicalReport | null;
  isAnalyzing: boolean;
  loadingStep: number;
  error: string | null;
  clearError: () => void;
  addFiles: (incoming: File[]) => Promise<void>;
  removeFile: (id: string) => void;
  appendVoiceTranscript: (transcript: string) => void;
  runAnalysis: () => Promise<void>;
  clearAllData: () => void;
}

function hasReadableStructuredMedicalInfo(report: MedicalReport): boolean {
  return (
    report.conditions.length > 0 ||
    report.medicines.length > 0 ||
    report.allergies.length > 0 ||
    report.tests.length > 0 ||
    report.timeline.length > 0 ||
    report.alerts.length > 0
  );
}

/**
 * Manages the medical record upload, awaited image compression, client-side
 * rate limiting, caching, Gemini analysis lifecycle, and session-only state.
 * @returns Current analysis state and actions for managing it.
 */
export function useAnalysis(): UseAnalysisReturn {
  const [activeTab, setActiveTab] = useState<TabId>('upload');
  const [language, setLanguage] = useState<Language>('en');
  const [files, setFiles] = useState<UploadedRecordFile[]>([]);
  const [notes, setNotes] = useState<string>('');
  const [debouncedNotes, setDebouncedNotes] = useState<string>('');
  const [report, setReport] = useState<MedicalReport | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  const lastRequestTimeRef = useRef<number>(0);
  const filesRef = useRef<UploadedRecordFile[]>([]);
  const pendingPrepRef = useRef<Promise<UploadedRecordFile[]>>(
    Promise.resolve([]),
  );

  // Sync <html lang="..."> whenever the language toggle changes
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // Debounce notes normalization for stable processing
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedNotes(notes);
    }, DEBOUNCE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [notes]);

  // Rotate progress messages while analysis is running
  useEffect(() => {
    if (!isAnalyzing) {
      return;
    }

    const interval = window.setInterval(() => {
      setLoadingStep((prev) => (prev < 2 ? prev + 1 : prev));
    }, LOADING_STEP_INTERVAL_MS);

    return () => window.clearInterval(interval);
  }, [isAnalyzing]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const addFiles = useCallback(
    async (incoming: File[]) => {
      if (incoming.length === 0) return;

      const { accepted, errors } = validateFileList(
        incoming,
        filesRef.current.length,
      );
      if (errors.length > 0) {
        setError(errors.join(' '));
      } else {
        setError(null);
      }

      if (accepted.length === 0) return;

      const prepPromise = Promise.all(
        accepted.map((file) => prepareUploadedFile(file)),
      ).then((prepared) => {
        const merged = [...filesRef.current, ...prepared].slice(0, MAX_FILES);
        filesRef.current = merged;
        setFiles(merged);
        return merged;
      });

      pendingPrepRef.current = pendingPrepRef.current
        .catch(() => filesRef.current)
        .then(() => prepPromise);

      try {
        await prepPromise;
      } catch (err) {
        const t = getTranslations(language);
        setError(toSafeErrorMessage(err, t.errors.generic));
      }
    },
    [language],
  );

  const removeFile = useCallback((id: string) => {
    const nextFiles = filesRef.current.filter((item) => item.id !== id);
    filesRef.current = nextFiles;
    setFiles(nextFiles);
    setError(null);
  }, []);

  const appendVoiceTranscript = useCallback((transcript: string) => {
    const cleaned = sanitizeText(transcript);
    if (!cleaned) return;
    setNotes((prev) => {
      const separator = prev.trim().length > 0 ? '\n' : '';
      return `${prev.trimEnd()}${separator}${cleaned}`;
    });
  }, []);

  const runAnalysis = useCallback(async () => {
    const t = getTranslations(language);

    // Wait for any in-flight image compression / FileReader base64 conversion to finish
    let currentFiles = filesRef.current;
    try {
      const prepared = await pendingPrepRef.current;
      if (prepared.length > 0 || filesRef.current.length > 0) {
        currentFiles = filesRef.current;
      }
    } catch {
      currentFiles = filesRef.current;
    }

    const activeNotes = notes || debouncedNotes;
    const inputCheck = validateAnalysisInput(currentFiles.length, activeNotes);
    if (!inputCheck.valid) {
      setError(t.upload.missingInputError);
      return;
    }

    const now = Date.now();
    if (
      lastRequestTimeRef.current > 0 &&
      now - lastRequestTimeRef.current < RATE_LIMIT_MS
    ) {
      setError(t.upload.rateLimitError);
      return;
    }

    setError(null);
    setIsAnalyzing(true);
    setLoadingStep(0);

    try {
      const payload = {
        files: currentFiles.map((file) => ({
          name: file.name,
          mimeType: file.mimeType,
          data: file.base64Data,
        })),
        notes: sanitizeText(activeNotes),
        language,
      };

      const result = await analyzeMedicalRecords(payload);
      if (!result.fromCache) {
        lastRequestTimeRef.current = Date.now();
      }

      const hasImageFile = currentFiles.some((f) =>
        f.mimeType.startsWith('image/'),
      );
      if (hasImageFile && !hasReadableStructuredMedicalInfo(result.report)) {
        setReport(null);
        setError(t.errors.unreadableImage);
        return;
      }

      setReport(result.report);
      setActiveTab('report');
    } catch (err) {
      setReport(null);
      setError(toSafeErrorMessage(err, t.errors.generic));
    } finally {
      setIsAnalyzing(false);
    }
  }, [debouncedNotes, language, notes]);

  const clearAllData = useCallback(() => {
    filesRef.current = [];
    pendingPrepRef.current = Promise.resolve([]);
    setFiles([]);
    setNotes('');
    setDebouncedNotes('');
    setReport(null);
    setError(null);
    setIsAnalyzing(false);
    lastRequestTimeRef.current = 0;
    clearAnalysisCache();
    setActiveTab('upload');
  }, []);

  return {
    activeTab,
    setActiveTab,
    language,
    setLanguage,
    files,
    notes,
    setNotes,
    report,
    isAnalyzing,
    loadingStep,
    error,
    clearError,
    addFiles,
    removeFile,
    appendVoiceTranscript,
    runAnalysis,
    clearAllData,
  };
}
