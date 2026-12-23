import Phaser from 'phaser'

export function createControls(scene: Phaser.Scene) {
  const keyboard = scene.input.keyboard

  if (!keyboard) {
    throw new Error('GameScene requires keyboard input.')
  }

  const { E, G, L, O } = Phaser.Input.Keyboard.KeyCodes

  return {
    cursors: keyboard.createCursorKeys(),
    interact: keyboard.addKey(E),
    github: keyboard.addKey(G),
    liveDemo: keyboard.addKey(L),
    openLink: keyboard.addKey(O),
  }
}

export type Controls = ReturnType<typeof createControls>

/** Consume key presses every frame, including outside interaction zones. */
export function readInteractionInput(controls: Controls) {
  const justDown = Phaser.Input.Keyboard.JustDown

  return {
    interact: justDown(controls.interact),
    github: justDown(controls.github),
    liveDemo: justDown(controls.liveDemo),
    openLink: justDown(controls.openLink),
  }
}

export type InteractionInput = ReturnType<typeof readInteractionInput>
