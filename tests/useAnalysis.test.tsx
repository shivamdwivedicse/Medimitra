import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  AnalysisRequestPayload,
  MedicalReport,
} from '../src/types/medical';
import type { AnalysisResponse } from '../src/services/geminiService';
import { RATE_LIMIT_MS } from '../src/utils/constants';
import { en } from '../src/i18n/en';
import { useAnalysis } from '../src/hooks/useAnalysis';

const mocks = vi.hoisted(() => ({
  analyze:
    vi.fn<(payload: AnalysisRequestPayload) => Promise<AnalysisResponse>>(),
  clearCache: vi.fn<() => void>(),
}));

vi.mock('../src/services/geminiService', () => ({
  analyzeMedicalRecords: mocks.analyze,
  clearAnalysisCache: mocks.clearCache,
}));

const SAMPLE_REPORT: MedicalReport = {
  patient: {},
  conditions: [],
  medicines: [],
  allergies: [],
  tests: [],
  timeline: [],
  alerts: [],
  doctorSummary: '',
  confidenceNotes: [],
};

function prepareHook() {
  const hook = renderHook(() => useAnalysis());
  act(() => hook.result.current.setNotes('Patient medical notes'));
  return hook;
}

describe('useAnalysis', () => {
  beforeEach(() => {
    vi.useRealTimers();
    mocks.analyze.mockReset();
    mocks.clearCache.mockReset();
    document.documentElement.lang = 'en';
  });

  it('sets the loading state while the analysis request is pending', async () => {
    let resolveRequest!: (response: AnalysisResponse) => void;
    mocks.analyze.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      }),
    );
    const { result } = prepareHook();
    let requestPromise = Promise.resolve();

    act(() => {
      requestPromise = result.current.runAnalysis();
    });
    await waitFor(() => expect(result.current.isAnalyzing).toBe(true));

    await act(async () => {
      resolveRequest({ report: SAMPLE_REPORT, fromCache: false });
      await requestPromise;
    });

    expect(result.current.isAnalyzing).toBe(false);
  });

  it('stores the returned report and opens the report tab after success', async () => {
    mocks.analyze.mockResolvedValue({
      report: SAMPLE_REPORT,
      fromCache: false,
    });
    const { result } = prepareHook();

    await act(async () => result.current.runAnalysis());

    expect(result.current.report).toEqual(SAMPLE_REPORT);
    expect(result.current.activeTab).toBe('report');
    expect(result.current.error).toBeNull();
  });

  it('shows a safe error when analysis rejects', async () => {
    mocks.analyze.mockRejectedValue(new Error('Invalid medical report format'));
    const { result } = prepareHook();

    await act(async () => result.current.runAnalysis());

    expect(result.current.report).toBeNull();
    expect(result.current.error).toBe('Invalid medical report format');
    expect(result.current.isAnalyzing).toBe(false);
  });

  it('shows the rate-limit message when called twice within ten seconds', async () => {
    mocks.analyze.mockResolvedValue({
      report: SAMPLE_REPORT,
      fromCache: false,
    });
    const { result } = prepareHook();

    await act(async () => result.current.runAnalysis());
    await act(async () => result.current.runAnalysis());

    expect(result.current.error).toBe(en.upload.rateLimitError);
    expect(mocks.analyze).toHaveBeenCalledTimes(1);
  });

  it('uses the service cache for identical input after the rate limit expires', async () => {
    mocks.analyze
      .mockResolvedValueOnce({ report: SAMPLE_REPORT, fromCache: false })
      .mockResolvedValueOnce({ report: SAMPLE_REPORT, fromCache: true });
    const { result } = prepareHook();

    vi.useFakeTimers();
    try {
      await act(async () => result.current.runAnalysis());
      await vi.advanceTimersByTimeAsync(RATE_LIMIT_MS);
      await act(async () => result.current.runAnalysis());

      expect(mocks.analyze).toHaveBeenCalledTimes(2);
      expect(result.current.report).toEqual(SAMPLE_REPORT);
      expect(result.current.error).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});
