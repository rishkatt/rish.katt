import type Phaser from 'phaser'
import testMap from '../assets/maps/test-map.json'
import testHubMap from '../assets/maps/test-hub.json'
import projectsHubMap from '../assets/maps/projects-hub.json'
import contactHubMap from '../assets/maps/contact-hub.json'
import interestsHubMap from '../assets/maps/interests-hub.json'
import grassImg from '../assets/tilesets/grass.png'
import wallImg from '../assets/tilesets/wall.png'
import { GAME_HEIGHT, GAME_WIDTH } from '../game/config'

const MAPS = {
  'test-map': testMap,
  'about-hub': testHubMap,
  'projects-hub': projectsHubMap,
  'contact-hub': contactHubMap,
  'interests-hub': interestsHubMap,
} as const

const TILESETS = {
  grass: grassImg,
  wall: wallImg,
} as const

export type MapKey = keyof typeof MAPS
export const DEFAULT_MAP_KEY: MapKey = 'test-map'
export const DEFAULT_SPAWN = 'entrance'

export function isMapKey(value: string): value is MapKey {
  return Object.prototype.hasOwnProperty.call(MAPS, value)
}

/** Assets remain cached when GameScene restarts to enter another hub. */
export function preloadWorldAssets(scene: Phaser.Scene): void {
  for (const [key, map] of Object.entries(MAPS)) {
    if (!scene.cache.tilemap.exists(key)) {
      scene.load.tilemapTiledJSON(key, map)
    }
  }

  for (const [key, image] of Object.entries(TILESETS)) {
    if (!scene.textures.exists(key)) {
      scene.load.image(key, image)
    }
  }
}

export function createWorld(scene: Phaser.Scene, mapKey: MapKey) {
  const map = scene.make.tilemap({ key: mapKey })
  const grassTileset = map.addTilesetImage('grass', 'grass')
  const wallTileset = map.addTilesetImage('wall', 'wall')

  if (!grassTileset || !wallTileset) {
    throw new Error(`Map "${mapKey}" is missing the grass or wall tileset.`)
  }

  const groundLayer = map.createLayer('Ground', grassTileset, 0, 0)
  const collisionLayer = map.createLayer('Collision', wallTileset, 0, 0)

  if (!groundLayer || !collisionLayer) {
    throw new Error(`Map "${mapKey}" requires Ground and Collision layers.`)
  }

  collisionLayer.setCollisionByExclusion([-1])
  return { map, collisionLayer }
}

export function getSpawnPosition(map: Phaser.Tilemaps.Tilemap, spawnName: string) {
  const spawn = map.getObjectLayer('SpawnPoints')?.objects.find(
    (object) => object.name === spawnName,
  )

  return {
    x: spawn?.x ?? GAME_WIDTH / 2,
    y: spawn?.y ?? GAME_HEIGHT / 2,
  }
}
