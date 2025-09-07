export interface StoryPart {
  type: 'narrative' | 'action' | 'system' | 'error';
  text: string;
}

export interface GameState {
  story: StoryPart[];
  inventory: string[];
  isGameOver: boolean;
  currentScene: string;
}

export interface GeminiResponse {
  description: string;
  inventory: string[];
  gameOver: boolean;
  gameOverReason: string;
}
