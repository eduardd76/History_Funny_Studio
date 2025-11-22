import type {
  LLMProvider,
  ImageProvider,
  VideoProvider,
  TTSProvider,
  LipSyncProvider,
  ModerationProvider,
} from './types';

// Import mock providers
import { MockLLMProvider } from './llm/mock';
import { MockImageProvider } from './image/mock';
import { MockVideoProvider } from './video/mock';
import { MockTTSProvider } from './tts/mock';
import { MockLipSyncProvider } from './lipsync/mock';
import { MockModerationProvider } from './moderation/mock';

// Real provider imports (will be implemented later)
// import { OpenAILLMProvider } from './llm/openai';
// import { AnthropicLLMProvider } from './llm/anthropic';
// etc.

export function getLLMProvider(): LLMProvider {
  const provider = process.env.LLM_PROVIDER || 'mock';

  switch (provider) {
    case 'openai':
      // return new OpenAILLMProvider(process.env.OPENAI_API_KEY!);
      console.warn('OpenAI LLM provider not yet implemented, falling back to mock');
      return new MockLLMProvider();
    case 'anthropic':
      // return new AnthropicLLMProvider(process.env.ANTHROPIC_API_KEY!);
      console.warn('Anthropic LLM provider not yet implemented, falling back to mock');
      return new MockLLMProvider();
    case 'mock':
    default:
      return new MockLLMProvider();
  }
}

export function getImageProvider(): ImageProvider {
  const provider = process.env.IMAGE_PROVIDER || 'mock';

  switch (provider) {
    case 'openai':
      console.warn('OpenAI Image provider not yet implemented, falling back to mock');
      return new MockImageProvider();
    case 'stability':
      console.warn('Stability AI provider not yet implemented, falling back to mock');
      return new MockImageProvider();
    case 'mock':
    default:
      return new MockImageProvider();
  }
}

export function getVideoProvider(): VideoProvider {
  const provider = process.env.VIDEO_PROVIDER || 'mock';

  switch (provider) {
    case 'runway':
      console.warn('Runway provider not yet implemented, falling back to mock');
      return new MockVideoProvider();
    case 'pika':
      console.warn('Pika provider not yet implemented, falling back to mock');
      return new MockVideoProvider();
    case 'mock':
    default:
      return new MockVideoProvider();
  }
}

export function getTTSProvider(): TTSProvider {
  const provider = process.env.TTS_PROVIDER || 'mock';

  switch (provider) {
    case 'elevenlabs':
      console.warn('ElevenLabs provider not yet implemented, falling back to mock');
      return new MockTTSProvider();
    case 'openai':
      console.warn('OpenAI TTS provider not yet implemented, falling back to mock');
      return new MockTTSProvider();
    case 'mock':
    default:
      return new MockTTSProvider();
  }
}

export function getLipSyncProvider(): LipSyncProvider {
  const provider = process.env.LIPSYNC_PROVIDER || 'mock';

  switch (provider) {
    case 'did':
      console.warn('D-ID provider not yet implemented, falling back to mock');
      return new MockLipSyncProvider();
    case 'heygen':
      console.warn('HeyGen provider not yet implemented, falling back to mock');
      return new MockLipSyncProvider();
    case 'mock':
    default:
      return new MockLipSyncProvider();
  }
}

export function getModerationProvider(): ModerationProvider {
  const provider = process.env.MODERATION_PROVIDER || 'mock';

  switch (provider) {
    case 'openai':
      console.warn('OpenAI Moderation provider not yet implemented, falling back to mock');
      return new MockModerationProvider();
    case 'mock':
    default:
      return new MockModerationProvider();
  }
}
