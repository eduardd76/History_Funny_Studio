import { Worker, Job } from 'bullmq';
import { prisma } from '@/lib/db';
import { getImageProvider, getVideoProvider, getTTSProvider } from '@/lib/providers/factory';
import { saveDataURL } from '@/lib/storage/local';
import type { SceneGenerationJob } from '../config';
import Redis from 'ioredis';

const connection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

async function processSceneGeneration(job: Job<SceneGenerationJob>) {
  const { sceneId, projectId, visualPrompt, style, durationS, dialogueLines } = job.data;

  console.log(`[Scene ${sceneId}] Starting generation...`);

  try {
    // Update scene status
    await prisma.scene.update({
      where: { id: sceneId },
      data: { status: 'generating' },
    });

    // Step 1: Generate storyboard image
    console.log(`[Scene ${sceneId}] Generating storyboard image...`);
    const imageProvider = getImageProvider();
    const imageResult = await imageProvider.generate({
      prompt: `${visualPrompt}. Style: ${style}`,
      style,
      width: 1280,
      height: 720,
      quality: 'hd',
    });

    // Save image
    const imagePath = await saveDataURL(imageResult.url, `scene-${sceneId}-storyboard.png`);

    // Create asset record
    await prisma.asset.create({
      data: {
        sceneId,
        kind: 'image',
        url: imagePath,
        provider: imageResult.provider,
        metadata: {
          revisedPrompt: imageResult.revisedPrompt,
        },
      },
    });

    console.log(`[Scene ${sceneId}] Storyboard image saved to ${imagePath}`);

    // Step 2: Generate TTS for each dialogue line
    console.log(`[Scene ${sceneId}] Generating TTS for ${dialogueLines.length} dialogue lines...`);
    const ttsProvider = getTTSProvider();

    for (const line of dialogueLines) {
      const voiceId = line.voiceId || 'mock-male-1';
      const ttsResult = await ttsProvider.speak({
        text: line.text,
        voiceId,
        emotion: line.emotion,
      });

      // Save audio
      const audioPath = await saveDataURL(ttsResult.url, `dialogue-${line.id}.wav`);

      await prisma.asset.create({
        data: {
          sceneId,
          kind: 'audio',
          url: audioPath,
          provider: ttsResult.provider,
          metadata: {
            dialogueLineId: line.id,
            durationS: ttsResult.durationS,
          },
        },
      });

      console.log(`[Scene ${sceneId}] TTS generated for dialogue line ${line.id}`);
    }

    // Step 3: Generate scene video
    console.log(`[Scene ${sceneId}] Generating scene video...`);
    const videoProvider = getVideoProvider();
    const videoResult = await videoProvider.generate({
      prompt: visualPrompt,
      durationS,
      style,
      width: 1280,
      height: 720,
      fps: 24,
      imageUrl: imagePath, // Use storyboard as reference
    });

    // Save video
    const videoPath = await saveDataURL(videoResult.url, `scene-${sceneId}-video.mp4`);

    await prisma.asset.create({
      data: {
        sceneId,
        kind: 'video',
        url: videoPath,
        provider: videoResult.provider,
        metadata: {
          durationS: videoResult.durationS,
          jobId: videoResult.jobId,
        },
      },
    });

    console.log(`[Scene ${sceneId}] Scene video saved to ${videoPath}`);

    // Update scene status to completed
    await prisma.scene.update({
      where: { id: sceneId },
      data: { status: 'completed' },
    });

    console.log(`[Scene ${sceneId}] Generation completed successfully`);

    return { success: true, sceneId };
  } catch (error) {
    console.error(`[Scene ${sceneId}] Generation failed:`, error);

    // Update scene status to error
    await prisma.scene.update({
      where: { id: sceneId },
      data: { status: 'error' },
    });

    throw error;
  }
}

// Create and export the worker
export const sceneGenerationWorker = new Worker(
  'scene-generation',
  processSceneGeneration,
  {
    connection,
    concurrency: 3, // Process up to 3 scenes concurrently
  }
);

sceneGenerationWorker.on('completed', (job) => {
  console.log(`Job ${job.id} completed successfully`);
});

sceneGenerationWorker.on('failed', (job, err) => {
  console.error(`Job ${job?.id} failed:`, err);
});

console.log('Scene generation worker started');
