import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { enqueueSceneGeneration, enqueueVideoRender } from '@/lib/queue/config';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const projectId = params.id;

    // Fetch project with scenes
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        scenes: {
          include: {
            dialogueLines: {
              include: {
                character: true,
              },
            },
          },
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!project) {
      return NextResponse.json(
        { error: 'Project not found' },
        { status: 404 }
      );
    }

    // Update project status
    await prisma.project.update({
      where: { id: projectId },
      data: { status: 'generating' },
    });

    // Enqueue scene generation jobs
    const sceneJobs = await Promise.all(
      project.scenes.map((scene) =>
        enqueueSceneGeneration({
          sceneId: scene.id,
          projectId: project.id,
          visualPrompt: scene.visualPrompt,
          style: project.stylePreset,
          durationS: scene.durationS,
          dialogueLines: scene.dialogueLines.map((line) => ({
            id: line.id,
            text: line.text,
            characterName: line.character.name,
            voiceId: line.character.voiceId || undefined,
            emotion: line.emotion,
            timingS: line.timingS,
          })),
        })
      )
    );

    // After all scenes are processed, enqueue video render job
    // In production, this would be triggered by a completion event
    // For now, we'll enqueue it immediately with a delay
    setTimeout(async () => {
      await enqueueVideoRender({
        projectId: project.id,
        sceneIds: project.scenes.map((s) => s.id),
      });
    }, 5000); // Wait 5 seconds for scenes to process

    return NextResponse.json({
      success: true,
      message: 'Video generation started',
      jobs: sceneJobs.map((j) => j.id),
    });
  } catch (error) {
    console.error('Error starting video generation:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
