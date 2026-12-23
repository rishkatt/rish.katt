import type Phaser from 'phaser'
import { PLAYER_SETTINGS } from '../game/config'

export class Player {
  readonly gameObject: Phaser.GameObjects.Arc
  private readonly body: Phaser.Physics.Arcade.Body

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    collisionLayer: Phaser.Tilemaps.TilemapLayer,
  ) {
    const { radius, color } = PLAYER_SETTINGS

    // Replace this placeholder with a sprite when implementing Module 7.
    this.gameObject = scene.add.circle(x, y, radius, color)
    scene.physics.add.existing(this.gameObject)
    this.body = this.gameObject.body as Phaser.Physics.Arcade.Body
    scene.physics.add.collider(this.gameObject, collisionLayer)
  }

  update(cursors: Phaser.Types.Input.Keyboard.CursorKeys): void {
    const { speed } = PLAYER_SETTINGS

    // Preserve the original right/down precedence and diagonal movement speed.
    const velocityX = cursors.right.isDown ? speed : cursors.left.isDown ? -speed : 0
    const velocityY = cursors.down.isDown ? speed : cursors.up.isDown ? -speed : 0

    this.body.setVelocity(velocityX, velocityY)
  }
}
