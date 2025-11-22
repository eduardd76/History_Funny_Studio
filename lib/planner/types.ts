// Planning pipeline types

export interface PlanningInput {
  prompt: string;
  stylePreset: string;
  lengthTargetS: number;
}

export interface CharacterPlan {
  name: string;
  historicalFigureId: string;
  shortBio: string;
  comedicTrait: string;
  defaultVoiceHint: string;
}

export interface DialoguePlan {
  characterName: string;
  text: string;
  emotion: string;
  timingS: number;
}

export interface ScenePlan {
  order: number;
  setting: string;
  beatSummary: string;
  visualPrompt: string;
  durationS: number;
  dialogue: DialoguePlan[];
}

export interface VideoPlan {
  title: string;
  stylePreset: string;
  characters: CharacterPlan[];
  scenes: ScenePlan[];
}

export interface PlanningResult {
  success: boolean;
  plan?: VideoPlan;
  error?: string;
  moderationFlags?: {
    flagged: boolean;
    reason?: string;
  };
}
