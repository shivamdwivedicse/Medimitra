import { Mic, Square } from 'lucide-react';
import { memo, useEffect, useRef, useState } from 'react';
import type { Translations } from '../i18n/en';
import type { Language } from '../types/medical';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

interface WindowWithSpeechRecognition extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

export interface VoiceInputProps {
  language: Language;
  onTranscript: (text: string) => void;
  label: string;
  t: Translations['voice'];
  disabled?: boolean;
}

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as WindowWithSpeechRecognition;
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

/**
 * Accessible Web Speech API microphone input with graceful fallback when unsupported.
 */
export const VoiceInput = memo(function VoiceInput({
  language,
  onTranscript,
  label,
  t,
  disabled = false,
}: VoiceInputProps) {
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const speechConstructor = getSpeechRecognitionConstructor();
  const isSupported = speechConstructor !== null;

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const handleToggleRecording = () => {
    if (!speechConstructor) {
      setStatusMessage(t.unsupported);
      return;
    }

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      setStatusMessage(null);
      return;
    }

    try {
      const recognition = new speechConstructor();
      recognition.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
      recognition.continuous = true;
      recognition.interimResults = false;

      recognition.onresult = (event) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          if (result.isFinal && result[0]?.transcript) {
            finalTranscript += `${result[0].transcript} `;
          }
        }
        if (finalTranscript.trim()) {
          onTranscript(finalTranscript.trim());
        }
      };

      recognition.onerror = (event) => {
        setIsRecording(false);
        if (
          event.error === 'not-allowed' ||
          event.error === 'service-not-allowed'
        ) {
          setStatusMessage(t.permissionDenied);
        } else {
          setStatusMessage(t.errorGeneric);
        }
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
      setStatusMessage(null);
      setIsRecording(true);
      recognition.start();
    } catch {
      setIsRecording(false);
      setStatusMessage(t.errorGeneric);
    }
  };

  return (
    <div className="space-y-2">
      <p className="text-lg font-semibold text-[#1C1917]">{label}</p>
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          disabled={disabled || !isSupported}
          onClick={handleToggleRecording}
          aria-pressed={isRecording}
          className={`min-h-[48px] inline-flex items-center gap-3 px-5 py-3 rounded-xl font-semibold text-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
            isRecording
              ? 'bg-[#DC2626] text-white hover:bg-red-700'
              : 'bg-white border border-stone-300 text-[#1C1917] hover:bg-stone-100'
          }`}
        >
          {isRecording ? (
            <>
              <Square aria-hidden="true" className="h-5 w-5 fill-current" />
              <span>{t.stopRecording}</span>
            </>
          ) : (
            <>
              <Mic aria-hidden="true" className="h-5 w-5 text-[#0F766E]" />
              <span>{t.startRecording}</span>
            </>
          )}
        </button>

        {isRecording && (
          <span
            role="status"
            aria-live="polite"
            className="text-lg font-medium text-[#DC2626]"
          >
            {t.listening}
          </span>
        )}
      </div>

      {!isSupported && (
        <p role="status" className="text-base text-stone-600">
          {t.unsupported}
        </p>
      )}

      {statusMessage && isSupported && (
        <p
          role="status"
          aria-live="polite"
          className="text-base text-[#9A3412]"
        >
          {statusMessage}
        </p>
      )}
    </div>
  );
});
