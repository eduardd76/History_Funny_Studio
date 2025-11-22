import type { TTSProvider, TTSOptions, TTSResult } from '../types';

export class MockTTSProvider implements TTSProvider {
  async speak(options: TTSOptions): Promise<TTSResult> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // Estimate duration based on text length (rough approximation: 150 words per minute)
    const wordCount = options.text.split(/\s+/).length;
    const estimatedDurationS = Math.max(1, (wordCount / 150) * 60);

    // Create a mock audio data URL (silent audio)
    // In a real implementation, this would be actual audio
    const silentAudioBase64 = 'UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
    const dataUrl = `data:audio/wav;base64,${silentAudioBase64}`;

    return {
      url: dataUrl,
      durationS: estimatedDurationS,
      provider: 'mock'
    };
  }

  async listVoices(): Promise<Array<{ id: string; name: string; description?: string }>> {
    return [
      { id: 'mock-male-1', name: 'Mock Male Voice 1', description: 'Deep authoritative male voice' },
      { id: 'mock-male-2', name: 'Mock Male Voice 2', description: 'Medium pitch friendly male voice' },
      { id: 'mock-female-1', name: 'Mock Female Voice 1', description: 'Warm friendly female voice' },
      { id: 'mock-female-2', name: 'Mock Female Voice 2', description: 'Professional female voice' },
      { id: 'mock-character-1', name: 'Mock Character Voice', description: 'Comedic character voice' },
    ];
  }
}
