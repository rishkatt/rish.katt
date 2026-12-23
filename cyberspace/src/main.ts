import Phaser from 'phaser'
import { DEBUG_SETTINGS, GAME_HEIGHT, GAME_WIDTH } from './game/config'
import { GameScene } from './scenes/GameScene'

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  physics: {
    default: 'arcade',
    arcade: { debug: DEBUG_SETTINGS.physics },
  },
  scene: GameScene,
}

new Phaser.Game(config)
