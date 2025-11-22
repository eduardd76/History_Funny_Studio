import { Worker, Job } from 'bullmq';
import { prisma } from '@/lib/db';
import { composeFinalVideo } from '@/lib/render/compose_final';
import type { VideoRenderJob } from '../config';
import Redis from 'ioredis';

const connection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

async function processVideoRender(job: Job<VideoRenderJob>) {
  const { projectId, sceneIds } = job.data;

  console.log(`[VideoRender ${projectId}] Starting render...`);

  try {
    // Create render job record
    const renderJob = await prisma.renderJob.create({
      data: {
        projectId,
        status: 'processing',
        startedAt: new Date(),
      },
    });

    // Update project status
    await prisma.project.update({
      where: { id: projectId },
      data: { status: 'generating' },
    });

    // Compose final video
    const result = await composeFinalVideo({
      projectId,
      sceneIds,
    });

    if (!result.success) {
      throw new Error(result.error || 'Video composition failed');
    }

    // Update render job
    await prisma.renderJob.update({
      where: { id: renderJob.id },
      data: {
        status: 'completed',
        finishedAt: new Date(),
        logs: 'Video rendered successfully',
      },
    });

    console.log(`[VideoRender ${projectId}] Render completed successfully`);

    return {
      success: true,
      projectId,
      videoUrl: result.videoUrl,
    };
  } catch (error) {
    console.error(`[VideoRender ${projectId}] Render failed:`, error);

    // Update project status
    await prisma.project.update({
      where: { id: projectId },
      data: { status: 'error' },
    });

    // Find and update render job if it exists
    const renderJob = await prisma.renderJob.findFirst({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
    });

    if (renderJob) {
      await prisma.renderJob.update({
        where: { id: renderJob.id },
        data: {
          status: 'failed',
          finishedAt: new Date(),
          logs: error instanceof Error ? error.message : 'Unknown error',
        },
      });
    }

    throw error;
  }
}

// Create and export the worker
export const videoRenderWorker = new Worker(
  'video-render',
  processVideoRender,
  {
    connection,
    concurrency: 1, // Process one video at a time
  }
);

videoRenderWorker.on('completed', (job) => {
  console.log(`Render job ${job.id} completed successfully`);
});

videoRenderWorker.on('failed', (job, err) => {
  console.error(`Render job ${job?.id} failed:`, err);
});

console.log('Video render worker started');
