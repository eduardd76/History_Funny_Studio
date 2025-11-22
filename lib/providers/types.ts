// Provider abstraction interfaces

export interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LLMResponse {
  content: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface LLMProvider {
  complete(messages: LLMMessage[], options?: {
    temperature?: number;
    max_tokens?: number;
    model?: string;
  }): Promise<LLMResponse>;

  stream?(messages: LLMMessage[], options?: {
    temperature?: number;
    max_tokens?: number;
    model?: string;
  }): AsyncIterableIterator<string>;
}

export interface ImageGenerationOptions {
  prompt: string;
  style?: string;
  width?: number;
  height?: number;
  quality?: 'standard' | 'hd';
}

export interface ImageGenerationResult {
  url: string;
  revisedPrompt?: string;
  provider: string;
}

export interface ImageProvider {
  generate(options: ImageGenerationOptions): Promise<ImageGenerationResult>;
}

export interface VideoGenerationOptions {
  prompt: string;
  durationS: number;
  style?: string;
  width?: number;
  height?: number;
  fps?: number;
  imageUrl?: string; // for image-to-video
}

export interface VideoGenerationResult {
  url: string;
  durationS: number;
  provider: string;
  jobId?: string;
}

export interface VideoProvider {
  generate(options: VideoGenerationOptions): Promise<VideoGenerationResult>;
  checkStatus?(jobId: string): Promise<{ status: string; url?: string }>;
}

export interface TTSOptions {
  text: string;
  voiceId: string;
  emotion?: string;
  speed?: number;
}

export interface TTSResult {
  url: string;
  durationS: number;
  provider: string;
}

export interface TTSProvider {
  speak(options: TTSOptions): Promise<TTSResult>;
  listVoices?(): Promise<Array<{ id: string; name: string; description?: string }>>;
}

export interface LipSyncOptions {
  audioUrl: string;
  imageUrl: string;
  durationS?: number;
}

export interface LipSyncResult {
  url: string;
  durationS: number;
  provider: string;
}

export interface LipSyncProvider {
  sync(options: LipSyncOptions): Promise<LipSyncResult>;
}

export interface ModerationResult {
  flagged: boolean;
  categories: {
    [key: string]: boolean;
  };
  reason?: string;
}

export interface ModerationProvider {
  check(text: string): Promise<ModerationResult>;
}

// Provider factory types
export type ProviderType = 'llm' | 'image' | 'video' | 'tts' | 'lipsync' | 'moderation';

export interface ProviderConfig {
  provider: string;
  apiKey?: string;
  options?: Record<string, any>;
}
