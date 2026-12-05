import { describe, expect, it } from 'vitest';
import {
  getFinalSpeechTranscript,
  type SpeechRecognitionEventLike,
} from '../src/utils/speechRecognition';

describe('speech recognition helpers', () => {
  it('joins final speech results starting at the event result index', () => {
    const event: SpeechRecognitionEventLike = {
      resultIndex: 1,
      results: [
        { isFinal: true, length: 1, 0: { transcript: 'Earlier result' } },
        { isFinal: false, length: 1, 0: { transcript: 'interim text' } },
        { isFinal: true, length: 1, 0: { transcript: 'final text' } },
      ],
    };

    expect(getFinalSpeechTranscript(event)).toBe('final text');
  });

  it('returns an empty string when the event contains no final transcript', () => {
    const event: SpeechRecognitionEventLike = {
      resultIndex: 0,
      results: [
        { isFinal: false, length: 1, 0: { transcript: 'interim text' } },
      ],
    };

    expect(getFinalSpeechTranscript(event)).toBe('');
  });
});
