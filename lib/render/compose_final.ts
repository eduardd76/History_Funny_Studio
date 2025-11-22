import ffmpeg from 'fluent-ffmpeg';
import path from 'path';
import { prisma } from '@/lib/db';
import { saveFile } from '@/lib/storage/local';
import fs from 'fs/promises';

export interface CompositionInput {
  projectId: string;
  sceneIds: string[];
}

export interface CompositionResult {
  success: boolean;
  videoUrl?: string;
  subtitlesUrl?: string;
  durationS?: number;
  error?: string;
}

/**
 * Composes final video from scene assets
 */
export async function composeFinalVideo(input: CompositionInput): Promise<CompositionResult> {
  const { projectId, sceneIds } = input;

  try {
    console.log(`[Compositor] Starting composition for project ${projectId}`);

    // Fetch scenes with their assets
    const scenes = await prisma.scene.findMany({
      where: {
        id: { in: sceneIds },
      },
      include: {
        assets: true,
        dialogueLines: {
          include: {
            character: true,
          },
        },
      },
      orderBy: { order: 'asc' },
    });

    if (scenes.length === 0) {
      return {
        success: false,
        error: 'No scenes found',
      };
    }

    // For mock mode, we'll create a simple placeholder video
    // In production, this would use ffmpeg to stitch videos, overlay audio, and burn subtitles
    console.log(`[Compositor] Processing ${scenes.length} scenes`);

    // Generate subtitle file (WebVTT format)
    const subtitles = generateSubtitles(scenes);
    const subtitlesBuffer = Buffer.from(subtitles, 'utf-8');
    const subtitlesUrl = await saveFile(subtitlesBuffer, `${projectId}-subtitles.vtt`);

    console.log(`[Compositor] Subtitles saved to ${subtitlesUrl}`);

    // Calculate total duration
    const totalDuration = scenes.reduce((sum, scene) => sum + scene.durationS, 0);

    // In mock mode, create a simple composite placeholder
    const mockVideoUrl = await createMockComposite(scenes, projectId);

    console.log(`[Compositor] Mock composite video saved to ${mockVideoUrl}`);

    // Create FinalVideo record
    await prisma.finalVideo.create({
      data: {
        projectId,
        url: mockVideoUrl,
        durationS: totalDuration,
        subtitlesUrl,
        thumbnailUrl: scenes[0]?.assets.find(a => a.kind === 'image')?.url,
      },
    });

    // Update project status
    await prisma.project.update({
      where: { id: projectId },
      data: { status: 'completed' },
    });

    console.log(`[Compositor] Composition completed successfully`);

    return {
      success: true,
      videoUrl: mockVideoUrl,
      subtitlesUrl,
      durationS: totalDuration,
    };
  } catch (error) {
    console.error('[Compositor] Composition failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Generate WebVTT subtitle file
 */
function generateSubtitles(scenes: any[]): string {
  let vtt = 'WEBVTT\n\n';
  let currentTime = 0;

  for (const scene of scenes) {
    for (const line of scene.dialogueLines) {
      const startTime = currentTime + line.timingS;
      // Estimate end time based on text length (rough: 150 words/min)
      const wordCount = line.text.split(/\s+/).length;
      const durationS = Math.max(2, (wordCount / 150) * 60);
      const endTime = startTime + durationS;

      vtt += `${formatVTTTime(startTime)} --> ${formatVTTTime(endTime)}\n`;
      vtt += `<v ${line.character.name}>${line.text}\n\n`;
    }

    currentTime += scene.durationS;
  }

  return vtt;
}

/**
 * Format time for WebVTT (HH:MM:SS.mmm)
 */
function formatVTTTime(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 1000);

  return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(3, '0')}`;
}

/**
 * Create a mock composite video (placeholder for real ffmpeg implementation)
 */
async function createMockComposite(scenes: any[], projectId: string): Promise<string> {
  // In production, this would:
  // 1. Use ffmpeg to concatenate scene videos
  // 2. Overlay audio tracks at correct timestamps
  // 3. Burn in subtitles
  // 4. Export final MP4

  // For now, create a simple SVG animation placeholder
  const totalDuration = scenes.reduce((sum, scene) => sum + scene.durationS, 0);

  const svgContent = `
    <svg width="1280" height="720" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#000"/>
      <text x="50%" y="30%" text-anchor="middle" font-family="Arial" font-size="48" fill="#fff">
        HistoFunny Studio
      </text>
      <text x="50%" y="50%" text-anchor="middle" font-family="Arial" font-size="24" fill="#ccc">
        Compiled Video (${scenes.length} scenes)
      </text>
      <text x="50%" y="60%" text-anchor="middle" font-family="Arial" font-size="18" fill="#aaa">
        Duration: ${Math.floor(totalDuration)}s
      </text>
      <text x="50%" y="75%" text-anchor="middle" font-family="Arial" font-size="14" fill="#888">
        In production mode, this would be a real MP4 video
      </text>
      <circle cx="50%" cy="85%" r="30" fill="none" stroke="#fff" stroke-width="3">
        <animate attributeName="r" values="30;35;30" dur="2s" repeatCount="indefinite"/>
      </circle>
    </svg>
  `.trim();

  const buffer = Buffer.from(svgContent);
  return saveFile(buffer, `${projectId}-final.svg`);
}
