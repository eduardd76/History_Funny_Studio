# Provider System

## Overview

The provider system abstracts external AI and media services behind consistent interfaces. This allows:

- **Switching providers** without changing business logic
- **Mock providers** for development/testing
- **Multi-provider support** (fallback, A/B testing)
- **Cost optimization** (use cheaper providers where appropriate)

## Provider Types

### 1. LLM Provider

**Purpose**: Generate scripts, character descriptions, scene breakdowns

**Interface**:
```typescript
interface LLMProvider {
  complete(messages: LLMMessage[], options?: CompletionOptions): Promise<LLMResponse>;
  stream?(messages: LLMMessage[], options?: CompletionOptions): AsyncIterableIterator<string>;
}
```

**Available Implementations**:
- `MockLLMProvider` - Returns pre-defined comedy scripts
- `OpenAILLMProvider` - (TODO) Use GPT-4 for planning
- `AnthropicLLMProvider` - (TODO) Use Claude for planning

**Configuration**:
```env
LLM_PROVIDER=mock  # or openai, anthropic
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
```

### 2. Image Provider

**Purpose**: Generate storyboard frames from scene descriptions

**Interface**:
```typescript
interface ImageProvider {
  generate(options: ImageGenerationOptions): Promise<ImageGenerationResult>;
}
```

**Available Implementations**:
- `MockImageProvider` - Returns SVG placeholders
- `OpenAIImageProvider` - (TODO) DALL-E 3
- `StabilityImageProvider` - (TODO) Stable Diffusion

**Configuration**:
```env
IMAGE_PROVIDER=mock  # or openai, stability
OPENAI_IMAGE_API_KEY=sk-...
STABILITY_API_KEY=sk-...
```

### 3. Video Provider

**Purpose**: Generate scene videos from prompts

**Interface**:
```typescript
interface VideoProvider {
  generate(options: VideoGenerationOptions): Promise<VideoGenerationResult>;
  checkStatus?(jobId: string): Promise<StatusResult>;
}
```

**Available Implementations**:
- `MockVideoProvider` - Returns animated SVG placeholders
- `RunwayProvider` - (TODO) Runway Gen-2
- `PikaProvider` - (TODO) Pika 1.0

**Configuration**:
```env
VIDEO_PROVIDER=mock  # or runway, pika
RUNWAY_API_KEY=...
PIKA_API_KEY=...
```

### 4. TTS Provider

**Purpose**: Synthesize voice audio from dialogue text

**Interface**:
```typescript
interface TTSProvider {
  speak(options: TTSOptions): Promise<TTSResult>;
  listVoices?(): Promise<Voice[]>;
}
```

**Available Implementations**:
- `MockTTSProvider` - Returns silent audio
- `ElevenLabsProvider` - (TODO) ElevenLabs TTS
- `OpenAITTSProvider` - (TODO) OpenAI TTS

**Configuration**:
```env
TTS_PROVIDER=mock  # or elevenlabs, openai
ELEVENLABS_API_KEY=...
OPENAI_TTS_API_KEY=...
```

### 5. LipSync Provider

**Purpose**: Generate talking head videos with lip-sync

**Interface**:
```typescript
interface LipSyncProvider {
  sync(options: LipSyncOptions): Promise<LipSyncResult>;
}
```

**Available Implementations**:
- `MockLipSyncProvider` - Returns animated SVG face
- `DIDProvider` - (TODO) D-ID talking avatars
- `HeyGenProvider` - (TODO) HeyGen video avatars

**Configuration**:
```env
LIPSYNC_PROVIDER=mock  # or did, heygen
DID_API_KEY=...
HEYGEN_API_KEY=...
```

### 6. Moderation Provider

**Purpose**: Check content for safety/policy violations

**Interface**:
```typescript
interface ModerationProvider {
  check(text: string): Promise<ModerationResult>;
}
```

**Available Implementations**:
- `MockModerationProvider` - Basic keyword filtering
- `OpenAIModerationProvider` - (TODO) OpenAI Moderation API

**Configuration**:
```env
MODERATION_PROVIDER=mock  # or openai
OPENAI_MODERATION_KEY=...
```

## Adding a New Provider

### Step 1: Implement the Interface

Create a new file in the appropriate provider directory:

```typescript
// lib/providers/video/runway.ts
import type { VideoProvider, VideoGenerationOptions, VideoGenerationResult } from '../types';

export class RunwayProvider implements VideoProvider {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async generate(options: VideoGenerationOptions): Promise<VideoGenerationResult> {
    // 1. Make API request to Runway
    const response = await fetch('https://api.runwayml.com/v1/generate', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: options.prompt,
        duration: options.durationS,
        // ... map options to Runway API
      }),
    });

    const data = await response.json();

    // 2. Return standardized result
    return {
      url: data.video_url,
      durationS: options.durationS,
      provider: 'runway',
      jobId: data.id,
    };
  }

  async checkStatus(jobId: string): Promise<{ status: string; url?: string }> {
    // Poll Runway API for job status
    const response = await fetch(`https://api.runwayml.com/v1/jobs/${jobId}`, {
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
      },
    });

    const data = await response.json();

    return {
      status: data.status, // 'processing', 'completed', 'failed'
      url: data.status === 'completed' ? data.video_url : undefined,
    };
  }
}
```

### Step 2: Update Factory

Add your provider to the factory function:

```typescript
// lib/providers/factory.ts
import { RunwayProvider } from './video/runway';

export function getVideoProvider(): VideoProvider {
  const provider = process.env.VIDEO_PROVIDER || 'mock';

  switch (provider) {
    case 'runway':
      if (!process.env.RUNWAY_API_KEY) {
        console.warn('RUNWAY_API_KEY not set, falling back to mock');
        return new MockVideoProvider();
      }
      return new RunwayProvider(process.env.RUNWAY_API_KEY);

    case 'pika':
      // ... pika implementation

    case 'mock':
    default:
      return new MockVideoProvider();
  }
}
```

### Step 3: Document Configuration

Update `.env.example` with the new provider's configuration:

```env
# Video Generation
VIDEO_PROVIDER=runway
RUNWAY_API_KEY=your_api_key_here
```

### Step 4: Test

Write tests for your provider:

```typescript
// tests/providers/runway.test.ts
import { describe, it, expect } from 'vitest';
import { RunwayProvider } from '@/lib/providers/video/runway';

describe('Runway Provider', () => {
  it('should generate video', async () => {
    const provider = new RunwayProvider(process.env.RUNWAY_API_KEY!);

    const result = await provider.generate({
      prompt: 'Test scene',
      durationS: 5,
      style: 'cartoon',
    });

    expect(result.url).toBeTruthy();
    expect(result.provider).toBe('runway');
  });
});
```

## Provider Selection Strategy

### Development

Use mock providers for fast iteration without API costs:

```env
LLM_PROVIDER=mock
IMAGE_PROVIDER=mock
VIDEO_PROVIDER=mock
TTS_PROVIDER=mock
LIPSYNC_PROVIDER=mock
MODERATION_PROVIDER=mock
```

### Testing

Use real LLM/Moderation, mocks for expensive media generation:

```env
LLM_PROVIDER=openai
IMAGE_PROVIDER=mock
VIDEO_PROVIDER=mock
TTS_PROVIDER=mock
MODERATION_PROVIDER=openai
```

### Production

Use real providers for quality output:

```env
LLM_PROVIDER=anthropic  # Claude for better comedy writing
IMAGE_PROVIDER=openai   # DALL-E 3 for quality storyboards
VIDEO_PROVIDER=runway   # Gen-2 for video quality
TTS_PROVIDER=elevenlabs # Best voice synthesis
LIPSYNC_PROVIDER=did    # Optional talking heads
MODERATION_PROVIDER=openai
```

## Cost Optimization

### Per-Scene Costs (Approximate)

- **LLM (Planning)**: $0.01-0.05 per project
- **Image (Storyboard)**: $0.04 per scene (DALL-E 3)
- **Video**: $0.50-2.00 per scene (varies by provider)
- **TTS**: $0.15-0.30 per minute (ElevenLabs)
- **LipSync**: $0.10-0.50 per clip

### Optimization Strategies

1. **Use mocks in development** - Zero cost
2. **Cache LLM plans** - Reuse for similar prompts
3. **Reuse storyboards** - If scene unchanged
4. **Batch processing** - Some providers offer discounts
5. **Smart provider selection** - Use cheaper providers for drafts

## Error Handling

All providers should handle errors gracefully:

```typescript
async generate(options: VideoGenerationOptions): Promise<VideoGenerationResult> {
  try {
    // API call
  } catch (error) {
    console.error('Provider error:', error);

    // Return mock fallback
    return new MockVideoProvider().generate(options);

    // OR throw to be handled upstream
    throw new Error(`Video generation failed: ${error.message}`);
  }
}
```

## Rate Limiting

Implement rate limiting for external APIs:

```typescript
import { RateLimiter } from 'limiter';

export class OpenAIImageProvider implements ImageProvider {
  private limiter = new RateLimiter({
    tokensPerInterval: 50,
    interval: 'minute',
  });

  async generate(options: ImageGenerationOptions): Promise<ImageGenerationResult> {
    await this.limiter.removeTokens(1);
    // ... make API call
  }
}
```

## Monitoring

Track provider usage and costs:

```typescript
export async function generate(options: VideoGenerationOptions): Promise<VideoGenerationResult> {
  const startTime = Date.now();

  const result = await apiCall(options);

  // Log metrics
  console.log({
    provider: 'runway',
    operation: 'generate',
    duration: Date.now() - startTime,
    cost: estimateCost(options.durationS),
  });

  return result;
}
```

## Future Enhancements

- **Multi-provider fallback**: Try provider A, fallback to provider B
- **A/B testing**: Compare quality/cost across providers
- **Smart routing**: Choose provider based on style/requirements
- **Caching layer**: Cache expensive operations
- **Offline mode**: Generate everything with mocks
