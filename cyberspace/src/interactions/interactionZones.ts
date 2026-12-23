import type Phaser from 'phaser'
import { DEBUG_SETTINGS } from '../game/config'
import { DEFAULT_SPAWN } from '../world/maps'

/** Each action carries only the fields it actually needs. */
export type InteractionAction =
  | { action: 'message'; message: string }
  | { action: 'link'; url: string }
  | { action: 'transition'; targetMap: string; targetSpawn: string }
  | { action: 'about' }
  | { action: 'project'; projectId: string }
  | { action: 'contact'; contactId: string }
  | { action: 'interest'; interestId: string }

export type InteractionZone = InteractionAction & {
  zone: Phaser.GameObjects.Zone
}

/** Tiled properties are external data; narrow their values before using them. */
function readStringProperties(properties: unknown): Map<string, string> {
  const result = new Map<string, string>()

  if (Array.isArray(properties)) {
    for (const property of properties) {
      if (
        property &&
        typeof property.name === 'string' &&
        typeof property.value === 'string'
      ) {
        result.set(property.name, property.value)
      }
    }
  }

  return result
}

function parseAction(properties: unknown): InteractionAction | null {
  const values = readStringProperties(properties)
  const action = values.get('action') ?? 'message'

  switch (action) {
    case 'message':
      return { action, message: values.get('message') ?? 'No message found.' }
    case 'link':
      return { action, url: values.get('url') ?? '' }
    case 'transition':
      return {
        action,
        targetMap: values.get('targetMap') ?? '',
        targetSpawn: values.get('targetSpawn') ?? DEFAULT_SPAWN,
      }
    case 'about':
      return { action }
    case 'project':
      return { action, projectId: values.get('projectId') ?? '' }
    case 'contact':
      return { action, contactId: values.get('contactId') ?? '' }
    case 'interest':
      return { action, interestId: values.get('interestId') ?? '' }
    default:
      console.warn(`Unknown interaction action: "${action}".`)
      return null
  }
}

export function createInteractionZones(
  scene: Phaser.Scene,
  map: Phaser.Tilemaps.Tilemap,
): InteractionZone[] {
  const objects = map.getObjectLayer('Interactables')?.objects ?? []
  const zones: InteractionZone[] = []
  const debugGraphics = DEBUG_SETTINGS.interactionZones
    ? scene.add.graphics().lineStyle(2, 0x00ff00)
    : null

  for (const object of objects) {
    const { x, y, width, height } = object

    if (
      typeof x !== 'number' || typeof y !== 'number' ||
      typeof width !== 'number' || typeof height !== 'number' ||
      ![x, y, width, height].every(Number.isFinite) ||
      width <= 0 || height <= 0
    ) {
      console.warn(`Skipping invalid interaction rectangle: "${object.name}".`)
      continue
    }

    // Tiled rectangles use top-left coordinates; Phaser zones use centers.
    debugGraphics?.strokeRect(x, y, width, height)
    const action = parseAction(object.properties)
    if (!action) continue

    const zone = scene.add.zone(x + width / 2, y + height / 2, width, height)
    scene.physics.add.existing(zone, true)
    zones.push({ zone, ...action })
  }

  return zones
}

export function findActiveInteraction(
  scene: Phaser.Scene,
  player: Phaser.GameObjects.Arc,
  zones: readonly InteractionZone[],
): InteractionZone | null {
  // As before, the first overlapping zone in Tiled's object order wins.
  return zones.find(({ zone }) => scene.physics.overlap(player, zone)) ?? null
}
