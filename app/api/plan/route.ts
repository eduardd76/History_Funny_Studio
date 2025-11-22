import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { planFromIdea } from '@/lib/planner/plan_from_idea';

const PlanRequestSchema = z.object({
  prompt: z.string().min(10).max(2000),
  stylePreset: z.enum(['cartoon', 'cinematic', 'claymation', 'pixel', 'blackwhite']).default('cartoon'),
  lengthTarget: z.number().min(15).max(300).default(60),
  userId: z.string().optional(), // For now, we'll use a default user
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = PlanRequestSchema.parse(body);

    // Generate plan using AI
    const planResult = await planFromIdea({
      prompt: validatedData.prompt,
      stylePreset: validatedData.stylePreset,
      lengthTargetS: validatedData.lengthTarget,
    });

    if (!planResult.success) {
      return NextResponse.json(
        { error: planResult.error, moderationFlags: planResult.moderationFlags },
        { status: planResult.moderationFlags?.flagged ? 403 : 500 }
      );
    }

    const plan = planResult.plan!;

    // Create or get default user
    let user = await prisma.user.findFirst();
    if (!user) {
      user = await prisma.user.create({
        data: {
          email: 'demo@histofunny.studio',
          name: 'Demo User',
        },
      });
    }

    // Create project in database
    const project = await prisma.project.create({
      data: {
        userId: user.id,
        title: plan.title,
        prompt: validatedData.prompt,
        stylePreset: plan.stylePreset,
        lengthTarget: validatedData.lengthTarget,
        status: 'planning',
        planData: plan as any, // Store the full plan JSON
      },
    });

    // Create characters
    const characterRecords = await Promise.all(
      plan.characters.map((char) =>
        prisma.character.create({
          data: {
            projectId: project.id,
            name: char.name,
            historicalFigureId: char.historicalFigureId,
            description: char.shortBio,
            comedicTrait: char.comedicTrait,
            voiceHint: char.defaultVoiceHint,
          },
        })
      )
    );

    // Create a map of character names to IDs
    const characterMap = new Map(
      characterRecords.map((char) => [char.name, char.id])
    );

    // Create scenes with dialogue
    for (const scenePlan of plan.scenes) {
      const scene = await prisma.scene.create({
        data: {
          projectId: project.id,
          order: scenePlan.order,
          setting: scenePlan.setting,
          beatSummary: scenePlan.beatSummary,
          visualPrompt: scenePlan.visualPrompt,
          durationS: scenePlan.durationS,
          status: 'pending',
        },
      });

      // Create dialogue lines for this scene
      await Promise.all(
        scenePlan.dialogue.map((dialogue) =>
          prisma.dialogueLine.create({
            data: {
              sceneId: scene.id,
              characterId: characterMap.get(dialogue.characterName)!,
              text: dialogue.text,
              emotion: dialogue.emotion,
              timingS: dialogue.timingS,
            },
          })
        )
      );
    }

    // Update project status
    await prisma.project.update({
      where: { id: project.id },
      data: { status: 'draft' },
    });

    // Fetch complete project with relations
    const completeProject = await prisma.project.findUnique({
      where: { id: project.id },
      include: {
        characters: true,
        scenes: {
          include: {
            dialogueLines: {
              include: {
                character: true,
              },
            },
            assets: true,
          },
          orderBy: { order: 'asc' },
        },
      },
    });

    return NextResponse.json({
      success: true,
      project: completeProject,
    });
  } catch (error) {
    console.error('Planning error:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
