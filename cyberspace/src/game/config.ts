/** Shared game settings. Keep tuning values out of gameplay logic. */
export const GAME_WIDTH = 1280
export const GAME_HEIGHT = 720
export const SCENE_KEY = 'GameScene'

export const PLAYER_SETTINGS = {
  speed: 200,
  radius: 20,
  color: 0xff0000,
} as const

export const DEBUG_SETTINGS = {
  physics: false,
  interactionZones: true,
  placeholderText: true,
} as const
