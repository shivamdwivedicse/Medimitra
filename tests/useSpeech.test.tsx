import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSpeech } from '../src/hooks/useSpeech';
import { SPEECH_PITCH, SPEECH_RATE } from '../src/utils/constants';

class MockUtterance {
  lang = '';
  rate = 1;
  pitch = 1;
  onstart: (() => void) | null = null;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;

  constructor(readonly text: string) {
    utterances.push(this);
  }
}

const utterances: MockUtterance[] = [];
const speechSynthesisMock = {
  cancel: vi.fn(),
  speak: vi.fn(),
};

function installSpeechMocks() {
  utterances.length = 0;
  speechSynthesisMock.cancel.mockReset();
  speechSynthesisMock.speak.mockReset();
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: speechSynthesisMock,
  });
  Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
    configurable: true,
    value: MockUtterance,
  });
}

describe('useSpeech', () => {
  beforeEach(() => {
    installSpeechMocks();
  });

  afterEach(() => {
    cleanup();
    Reflect.deleteProperty(window, 'speechSynthesis');
    Reflect.deleteProperty(globalThis, 'SpeechSynthesisUtterance');
  });

  it('speaks in the selected language and tracks playback state', () => {
    const { result, unmount } = renderHook(() => useSpeech());

    act(() => result.current.speak('Read this report', 'hi'));

    expect(result.current.isSupported).toBe(true);
    expect(result.current.isSpeaking).toBe(true);
    expect(speechSynthesisMock.cancel).toHaveBeenCalledOnce();
    expect(speechSynthesisMock.speak).toHaveBeenCalledOnce();
    expect(utterances[0]).toMatchObject({
      text: 'Read this report',
      lang: 'hi-IN',
      rate: SPEECH_RATE,
      pitch: SPEECH_PITCH,
    });

    act(() => utterances[0].onend?.());
    expect(result.current.isSpeaking).toBe(false);
    act(() => result.current.stop());
    expect(speechSynthesisMock.cancel).toHaveBeenCalledTimes(2);
    unmount();
    expect(speechSynthesisMock.cancel).toHaveBeenCalledTimes(3);
  });

  it('does not attempt playback when the text is blank', () => {
    const { result } = renderHook(() => useSpeech());

    act(() => result.current.speak('  ', 'en'));

    expect(speechSynthesisMock.speak).not.toHaveBeenCalled();
    expect(result.current.isSpeaking).toBe(false);
  });

  it('gracefully skips speech controls when the browser API is unavailable', () => {
    Reflect.deleteProperty(window, 'speechSynthesis');
    Reflect.deleteProperty(globalThis, 'SpeechSynthesisUtterance');
    const { result } = renderHook(() => useSpeech());

    act(() => {
      result.current.speak('Report', 'en');
      result.current.stop();
    });

    expect(result.current.isSupported).toBe(false);
    expect(result.current.isSpeaking).toBe(false);
    expect(speechSynthesisMock.speak).not.toHaveBeenCalled();
  });
});
