import type Phaser from 'phaser'
import { GAME_HEIGHT, GAME_WIDTH } from '../game/config'

const DIALOGUE_STYLE = {
  width: GAME_WIDTH - 80,
  height: 180,
  textWidth: GAME_WIDTH - 160,
  maxTextHeight: 140,
  defaultFontSize: 20,
  minimumFontSize: 14,
  backgroundColor: 0x111827,
  borderColor: 0xffffff,
  textColor: '#ffffff',
  borderWidth: 3,
  lineSpacing: 4,
  depth: 999,
} as const

export class DialogueBox {
  private readonly background: Phaser.GameObjects.Rectangle
  private readonly text: Phaser.GameObjects.Text

  constructor(scene: Phaser.Scene) {
    const style = DIALOGUE_STYLE

    this.background = scene.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT - 110,
      style.width,
      style.height,
      style.backgroundColor,
    )
      .setScrollFactor(0)
      .setDepth(style.depth)
      .setStrokeStyle(style.borderWidth, style.borderColor)

    this.text = scene.add.text(60, GAME_HEIGHT - 180, '', {
      fontSize: `${style.defaultFontSize}px`,
      color: style.textColor,
      wordWrap: { width: style.textWidth, useAdvancedWrap: true },
      lineSpacing: style.lineSpacing,
    })
      .setScrollFactor(0)
      .setDepth(style.depth + 1)

    this.hide()
  }

  show(message: string): void {
    this.fitText(message)
    this.background.setVisible(true)
    this.text.setVisible(true)
  }

  hide(): void {
    this.background.setVisible(false)
    this.text.setVisible(false)
  }

  private fitText(message: string): void {
    const { defaultFontSize, minimumFontSize, maxTextHeight } = DIALOGUE_STYLE
    let fontSize: number = defaultFontSize

    this.text.setFontSize(fontSize)
    this.text.setText(message)

    while (this.text.height > maxTextHeight && fontSize > minimumFontSize) {
      fontSize -= 1
      this.text.setFontSize(fontSize)
    }
  }
}
