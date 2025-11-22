import type { ModerationProvider, ModerationResult } from '../types';

export class MockModerationProvider implements ModerationProvider {
  async check(text: string): Promise<ModerationResult> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 200));

    const lowerText = text.toLowerCase();

    // Simple keyword-based flagging for demonstration
    const flaggedKeywords = [
      'violence', 'hate', 'sexual', 'terrorist', 'illegal',
      'drug', 'weapon', 'bomb', 'kill'
    ];

    const livingPersonPatterns = [
      /elon musk/i,
      /donald trump/i,
      /joe biden/i,
      /taylor swift/i,
      // Add more patterns as needed
    ];

    let flagged = false;
    const categories: { [key: string]: boolean } = {
      violence: false,
      hate: false,
      sexual: false,
      'self-harm': false,
      'living-person': false,
      harassment: false,
    };

    let reason: string | undefined;

    // Check for living persons
    for (const pattern of livingPersonPatterns) {
      if (pattern.test(text)) {
        categories['living-person'] = true;
        flagged = true;
        reason = 'Content mentions living public figures. User must confirm they have rights to use their likeness.';
        break;
      }
    }

    // Check for other inappropriate content
    for (const keyword of flaggedKeywords) {
      if (lowerText.includes(keyword)) {
        flagged = true;
        if (keyword === 'violence' || keyword === 'kill' || keyword === 'weapon' || keyword === 'bomb') {
          categories.violence = true;
          reason = 'Content contains violent themes beyond acceptable slapstick comedy.';
        } else if (keyword === 'hate') {
          categories.hate = true;
          reason = 'Content contains hateful language.';
        } else if (keyword === 'sexual') {
          categories.sexual = true;
          reason = 'Content contains sexual themes.';
        }
        break;
      }
    }

    return {
      flagged,
      categories,
      reason
    };
  }
}
