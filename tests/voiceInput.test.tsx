import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { VoiceInput } from '../src/components/VoiceInput';
import { en } from '../src/i18n/en';
import type {
  SpeechRecognitionConstructor,
  SpeechRecognitionErrorEventLike,
  SpeechRecognitionEventLike,
  SpeechRecognitionInstance,
} from '../src/utils/speechRecognition';

class MockSpeechRecognition implements SpeechRecognitionInstance {
  static throwOnStart = false;

  lang = '';
  continuous = false;
  interimResults = false;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null = null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null = null;
  onend: (() => void) | null = null;
  start = vi.fn(() => {
    if (MockSpeechRecognition.throwOnStart) {
      throw new Error('Browser recognition unavailable');
    }
  });
  stop = vi.fn();

  constructor() {
    recognitionInstances.push(this);
  }
}

const MockRecognitionConstructor: SpeechRecognitionConstructor =
  MockSpeechRecognition;
const recognitionInstances: MockSpeechRecognition[] = [];

describe('VoiceInput', () => {
  beforeEach(() => {
    recognitionInstances.length = 0;
    MockSpeechRecognition.throwOnStart = false;
    Object.defineProperty(window, 'SpeechRecognition', {
      configurable: true,
      value: MockRecognitionConstructor,
    });
  });

  afterEach(() => {
    Reflect.deleteProperty(window, 'SpeechRecognition');
  });

  it('starts and stops recording and sends final transcript text', () => {
    const onTranscript = vi.fn();
    render(
      <main>
        <VoiceInput
          language="hi"
          onTranscript={onTranscript}
          label={en.upload.voiceLabel}
          t={en.voice}
        />
      </main>,
    );

    fireEvent.click(
      screen.getByRole('button', { name: en.voice.startRecording }),
    );
    const recognition = recognitionInstances[0];
    expect(recognition.lang).toBe('hi-IN');
    expect(recognition.continuous).toBe(true);
    expect(recognition.interimResults).toBe(false);
    expect(recognition.start).toHaveBeenCalledOnce();

    recognition.onresult?.({
      resultIndex: 0,
      results: [
        { isFinal: true, length: 1, 0: { transcript: 'पहला नोट' } },
        { isFinal: false, length: 1, 0: { transcript: 'अधूरा' } },
      ],
    });
    expect(onTranscript).toHaveBeenCalledWith('पहला नोट');

    fireEvent.click(
      screen.getByRole('button', { name: en.voice.stopRecording }),
    );
    expect(recognition.stop).toHaveBeenCalledOnce();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('shows a permission error after the browser rejects microphone access', () => {
    render(
      <VoiceInput
        language="en"
        onTranscript={vi.fn()}
        label={en.upload.voiceLabel}
        t={en.voice}
      />,
    );

    fireEvent.click(
      screen.getByRole('button', { name: en.voice.startRecording }),
    );
    act(() => recognitionInstances[0].onerror?.({ error: 'not-allowed' }));

    expect(screen.getByText(en.voice.permissionDenied)).toBeInTheDocument();
  });

  it('shows a generic message when recognition cannot start', () => {
    MockSpeechRecognition.throwOnStart = true;
    render(
      <VoiceInput
        language="en"
        onTranscript={vi.fn()}
        label={en.upload.voiceLabel}
        t={en.voice}
      />,
    );
    fireEvent.click(
      screen.getByRole('button', { name: en.voice.startRecording }),
    );

    expect(screen.getByRole('status')).toHaveTextContent(en.voice.errorGeneric);
  });
});
