import { useCallback, useEffect, useState } from 'react';
import type { Language } from '../types/medical';
import { SPEECH_PITCH, SPEECH_RATE } from '../utils/constants';

export interface UseSpeechReturn {
  isSupported: boolean;
  isSpeaking: boolean;
  speak: (text: string, language: Language) => void;
  stop: () => void;
}

/**
 * Provides accessible Read Aloud support via the Web SpeechSynthesis API.
 * @returns Speech capability, playback state, and speak/stop actions.
 */
export function useSpeech(): UseSpeechReturn {
  const isSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  const stop = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, [isSupported]);

  const speak = useCallback(
    (text: string, language: Language) => {
      if (!isSupported || !text.trim()) return;

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
      utterance.rate = SPEECH_RATE;
      utterance.pitch = SPEECH_PITCH;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    },
    [isSupported],
  );

  useEffect(() => {
    return () => {
      if (isSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSupported]);

  return {
    isSupported,
    isSpeaking,
    speak,
    stop,
  };
}
