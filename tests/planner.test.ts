import { describe, it, expect, beforeAll } from 'vitest';
import { planFromIdea } from '@/lib/planner/plan_from_idea';

describe('Planning Pipeline', () => {
  it('should generate a valid plan from a simple prompt', async () => {
    const result = await planFromIdea({
      prompt: 'Napoleon and Caesar arguing about smartphones in ancient Rome',
      stylePreset: 'cartoon',
      lengthTargetS: 60,
    });

    expect(result.success).toBe(true);
    expect(result.plan).toBeDefined();
    expect(result.plan?.characters.length).toBeGreaterThan(0);
    expect(result.plan?.scenes.length).toBeGreaterThan(0);
  });

  it('should reject inappropriate content', async () => {
    const result = await planFromIdea({
      prompt: 'A violent video with hate speech',
      stylePreset: 'cartoon',
      lengthTargetS: 60,
    });

    // Mock moderation should flag this
    expect(result.success).toBe(false);
    expect(result.moderationFlags?.flagged).toBe(true);
  });

  it('should have properly structured scenes', async () => {
    const result = await planFromIdea({
      prompt: 'Einstein teaching Newton about quantum physics',
      stylePreset: 'cinematic',
      lengthTargetS: 90,
    });

    expect(result.success).toBe(true);

    const plan = result.plan!;
    expect(plan.scenes.length).toBeGreaterThan(0);

    for (const scene of plan.scenes) {
      expect(scene.order).toBeGreaterThanOrEqual(0);
      expect(scene.setting).toBeTruthy();
      expect(scene.visualPrompt).toBeTruthy();
      expect(scene.durationS).toBeGreaterThan(0);
      expect(scene.dialogue).toBeDefined();
    }
  });

  it('should map dialogue to valid characters', async () => {
    const result = await planFromIdea({
      prompt: 'Cleopatra and Marie Curie discussing science',
      stylePreset: 'cartoon',
      lengthTargetS: 60,
    });

    expect(result.success).toBe(true);

    const plan = result.plan!;
    const characterNames = new Set(plan.characters.map(c => c.name));

    for (const scene of plan.scenes) {
      for (const dialogue of scene.dialogue) {
        expect(characterNames.has(dialogue.characterName)).toBe(true);
      }
    }
  });
});
