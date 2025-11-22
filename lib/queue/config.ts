import { Queue, Worker, QueueEvents } from 'bullmq';
import Redis from 'ioredis';

// Redis connection
const connection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

// Queue names
export const QUEUE_NAMES = {
  SCENE_GENERATION: 'scene-generation',
  VIDEO_RENDER: 'video-render',
} as const;

// Job types
export interface SceneGenerationJob {
  sceneId: string;
  projectId: string;
  visualPrompt: string;
  style: string;
  durationS: number;
  dialogueLines: Array<{
    id: string;
    text: string;
    characterName: string;
    voiceId?: string;
    emotion: string;
    timingS: number;
  }>;
}

export interface VideoRenderJob {
  projectId: string;
  sceneIds: string[];
}

// Create queues
export const sceneGenerationQueue = new Queue<SceneGenerationJob>(
  QUEUE_NAMES.SCENE_GENERATION,
  { connection }
);

export const videoRenderQueue = new Queue<VideoRenderJob>(
  QUEUE_NAMES.VIDEO_RENDER,
  { connection }
);

// Queue events for monitoring
export const sceneGenerationEvents = new QueueEvents(QUEUE_NAMES.SCENE_GENERATION, { connection });
export const videoRenderEvents = new QueueEvents(QUEUE_NAMES.VIDEO_RENDER, { connection });

// Helper to add scene generation job
export async function enqueueSceneGeneration(job: SceneGenerationJob) {
  return sceneGenerationQueue.add(`scene-${job.sceneId}`, job, {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
  });
}

// Helper to add video render job
export async function enqueueVideoRender(job: VideoRenderJob) {
  return videoRenderQueue.add(`render-${job.projectId}`, job, {
    attempts: 2,
    backoff: {
      type: 'exponential',
      delay: 5000,
    },
  });
}
