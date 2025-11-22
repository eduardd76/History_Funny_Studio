import { getLLMProvider, getModerationProvider } from '../providers/factory';
import type { PlanningInput, PlanningResult, VideoPlan } from './types';
import { z } from 'zod';

// Validation schemas
const DialogueSchema = z.object({
  character_name: z.string(),
  text: z.string(),
  emotion: z.string(),
  timing_s: z.number(),
});

const SceneSchema = z.object({
  order: z.number(),
  setting: z.string(),
  beat_summary: z.string(),
  visual_prompt: z.string(),
  duration_s: z.number(),
  dialogue: z.array(DialogueSchema),
});

const CharacterSchema = z.object({
  name: z.string(),
  historical_figure_id: z.string(),
  short_bio: z.string(),
  comedic_trait: z.string(),
  default_voice_hint: z.string(),
});

const VideoPlanSchema = z.object({
  title: z.string(),
  style_preset: z.string(),
  characters: z.array(CharacterSchema),
  scenes: z.array(SceneSchema),
});

/**
 * Main planning function that converts a user's idea into a structured video plan
 */
export async function planFromIdea(input: PlanningInput): Promise<PlanningResult> {
  try {
    // Step 1: Moderation check
    const moderationProvider = getModerationProvider();
    const moderationResult = await moderationProvider.check(input.prompt);

    if (moderationResult.flagged) {
      return {
        success: false,
        error: moderationResult.reason || 'Content flagged by moderation system',
        moderationFlags: {
          flagged: true,
          reason: moderationResult.reason,
        },
      };
    }

    // Step 2: Generate plan using LLM
    const llmProvider = getLLMProvider();

    const systemPrompt = `You are a creative comedy writer specializing in historical character videos.
Your task is to create a funny, engaging video script featuring historical figures in anachronistic situations.

Rules:
1. Only use public domain historical figures (no living persons without explicit permission)
2. Keep it light and comedic - slapstick is fine, but avoid graphic violence or adult content
3. Create 3-8 scenes that tell a complete story with setup, escalation, and punchline
4. Each scene should have clear visual prompts suitable for image/video generation
5. Dialogue should be witty, historically-aware but playful
6. Consider the target length when planning scene durations

Output ONLY valid JSON matching this structure:
{
  "title": "string",
  "style_preset": "${input.stylePreset}",
  "characters": [
    {
      "name": "string",
      "historical_figure_id": "string (lowercase slug)",
      "short_bio": "string",
      "comedic_trait": "string",
      "default_voice_hint": "string (e.g., 'deep authoritative male')"
    }
  ],
  "scenes": [
    {
      "order": 0,
      "setting": "string",
      "beat_summary": "string",
      "visual_prompt": "string (detailed prompt for image generation in ${input.stylePreset} style)",
      "duration_s": number,
      "dialogue": [
        {
          "character_name": "string (must match a character name above)",
          "text": "string",
          "emotion": "string",
          "timing_s": number (when in scene this line starts)
        }
      ]
    }
  ]
}`;

    const userPrompt = `Create a ${input.lengthTargetS}-second comedic video based on this idea:

"${input.prompt}"

Style: ${input.stylePreset}
Target length: ${input.lengthTargetS} seconds

Remember to output ONLY valid JSON, no markdown or other text.`;

    const response = await llmProvider.complete([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ], {
      temperature: 0.8,
      max_tokens: 4000,
    });

    // Step 3: Parse and validate the response
    let planData: any;
    try {
      // Try to extract JSON from the response (in case LLM wrapped it in markdown)
      const jsonMatch = response.content.match(/```json\n([\s\S]*?)\n```/) ||
                       response.content.match(/```\n([\s\S]*?)\n```/);
      const jsonString = jsonMatch ? jsonMatch[1] : response.content;
      planData = JSON.parse(jsonString.trim());
    } catch (parseError) {
      console.error('Failed to parse LLM response:', response.content);
      return {
        success: false,
        error: 'Failed to parse video plan from AI response',
      };
    }

    // Validate against schema
    const validationResult = VideoPlanSchema.safeParse(planData);
    if (!validationResult.success) {
      console.error('Validation failed:', validationResult.error);
      return {
        success: false,
        error: 'Invalid video plan structure: ' + validationResult.error.message,
      };
    }

    const plan: VideoPlan = {
      title: planData.title,
      stylePreset: planData.style_preset,
      characters: planData.characters.map((c: any) => ({
        name: c.name,
        historicalFigureId: c.historical_figure_id,
        shortBio: c.short_bio,
        comedicTrait: c.comedic_trait,
        defaultVoiceHint: c.default_voice_hint,
      })),
      scenes: planData.scenes.map((s: any) => ({
        order: s.order,
        setting: s.setting,
        beatSummary: s.beat_summary,
        visualPrompt: s.visual_prompt,
        durationS: s.duration_s,
        dialogue: s.dialogue.map((d: any) => ({
          characterName: d.character_name,
          text: d.text,
          emotion: d.emotion,
          timingS: d.timing_s,
        })),
      })),
    };

    return {
      success: true,
      plan,
    };
  } catch (error) {
    console.error('Planning error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred during planning',
    };
  }
}
