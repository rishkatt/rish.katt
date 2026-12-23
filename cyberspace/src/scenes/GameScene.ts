import Phaser from 'phaser'
import { DEBUG_SETTINGS, SCENE_KEY } from '../game/config'
import { Player } from '../entities/Player'
import { createControls, readInteractionInput, type Controls } from '../input/controls'
import { InteractionSystem } from '../interactions/InteractionSystem'
import {
  createInteractionZones,
  findActiveInteraction,
  type InteractionZone,
} from '../interactions/interactionZones'
import { DialogueBox } from '../ui/DialogueBox'
import {
  createWorld,
  DEFAULT_MAP_KEY,
  DEFAULT_SPAWN,
  getSpawnPosition,
  preloadWorldAssets,
  type MapKey,
} from '../world/maps'

interface SceneStartData {
  mapKey?: MapKey
  spawn?: string
}

/** Coordinates the game systems through Phaser's scene lifecycle. */
export class GameScene extends Phaser.Scene {
  private currentMapKey: MapKey = DEFAULT_MAP_KEY
  private currentSpawn = DEFAULT_SPAWN
  private player!: Player
  private controls!: Controls
  private interactions!: InteractionSystem
  private interactionZones: InteractionZone[] = []

  constructor() {
    super(SCENE_KEY)
  }

  init(data: SceneStartData = {}): void {
    this.currentMapKey = data.mapKey ?? DEFAULT_MAP_KEY
    this.currentSpawn = data.spawn || DEFAULT_SPAWN
  }

  preload(): void {
    preloadWorldAssets(this)
  }

  create(): void {
    const { map, collisionLayer } = createWorld(this, this.currentMapKey)
    const spawn = getSpawnPosition(map, this.currentSpawn)

    this.player = new Player(this, spawn.x, spawn.y, collisionLayer)
    this.controls = createControls(this)
    this.interactionZones = createInteractionZones(this, map)
    this.interactions = new InteractionSystem(
      new DialogueBox(this),
      (mapKey, spawn) => this.scene.restart({ mapKey, spawn }),
    )

    this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels)
    this.cameras.main.startFollow(this.player.gameObject)

    if (DEBUG_SETTINGS.placeholderText) {
      this.add.text(100, 100, 'Hello, Phaser!')
    }
  }

  update(): void {
    this.player.update(this.controls.cursors)

    const active = findActiveInteraction(this, this.player.gameObject, this.interactionZones)
    const input = readInteractionInput(this.controls)

    this.interactions.update(active, input)
  }
}
