
export interface Player {
  id: string;
  name: string;
  score: number;
  lives: number;
  isHuman: boolean;
  lastPick?: { fruitId: number; wasPoisoned: boolean } | null;
}

export interface Fruit {
  id: number;
  emoji: string;
  isPoisoned: boolean;
  isRevealed: boolean;
}

export enum GameStatus {
  Lobby = 'LOBBY',
  RoundStarting = 'ROUND_STARTING',
  PlayerTurn = 'PLAYER_TURN',
  BotsTurn = 'BOTS_TURN',
  RoundOver = 'ROUND_OVER',
  GameOver = 'GAME_OVER',
}
