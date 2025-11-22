import { describe, it, expect } from 'vitest';
import { MockLLMProvider } from '@/lib/providers/llm/mock';
import { MockImageProvider } from '@/lib/providers/image/mock';
import { MockVideoProvider } from '@/lib/providers/video/mock';
import { MockTTSProvider } from '@/lib/providers/tts/mock';
import { MockModerationProvider } from '@/lib/providers/moderation/mock';

describe('Mock Providers', () => {
  describe('LLM Provider', () => {
    it('should return a valid response', async () => {
      const provider = new MockLLMProvider();
      const response = await provider.complete([
        { role: 'user', content: 'Generate a historical comedy video plan' },
      ]);

      expect(response.content).toBeTruthy();
      expect(response.usage).toBeDefined();
    });
  });

  describe('Image Provider', () => {
    it('should generate a placeholder image', async () => {
      const provider = new MockImageProvider();
      const result = await provider.generate({
        prompt: 'Napoleon in cartoon style',
        style: 'cartoon',
      });

      expect(result.url).toBeTruthy();
      expect(result.provider).toBe('mock');
    });
  });

  describe('Video Provider', () => {
    it('should generate a placeholder video', async () => {
      const provider = new MockVideoProvider();
      const result = await provider.generate({
        prompt: 'Historical scene',
        durationS: 10,
        style: 'cartoon',
      });

      expect(result.url).toBeTruthy();
      expect(result.durationS).toBe(10);
      expect(result.provider).toBe('mock');
    });
  });

  describe('TTS Provider', () => {
    it('should generate audio from text', async () => {
      const provider = new MockTTSProvider();
      const result = await provider.speak({
        text: 'Hello, I am Napoleon!',
        voiceId: 'mock-male-1',
      });

      expect(result.url).toBeTruthy();
      expect(result.durationS).toBeGreaterThan(0);
      expect(result.provider).toBe('mock');
    });

    it('should list available voices', async () => {
      const provider = new MockTTSProvider();
      const voices = await provider.listVoices!();

      expect(voices.length).toBeGreaterThan(0);
      expect(voices[0]).toHaveProperty('id');
      expect(voices[0]).toHaveProperty('name');
    });
  });

  describe('Moderation Provider', () => {
    it('should pass safe content', async () => {
      const provider = new MockModerationProvider();
      const result = await provider.check('Napoleon and Caesar having a friendly debate');

      expect(result.flagged).toBe(false);
    });

    it('should flag violent content', async () => {
      const provider = new MockModerationProvider();
      const result = await provider.check('Video about violence and weapons');

      expect(result.flagged).toBe(true);
      expect(result.categories.violence).toBe(true);
    });
  });
});
