import Phaser from 'phaser'
import { aboutData } from './data/about'
import { getProjectById } from './data/projects'
import { getContactById } from './data/contacts'
import { getInterestById } from './data/interests'
import testMap from './assets/maps/test-map.json'
import testHubMap from './assets/maps/test-hub.json'
import projectsHubMap from './assets/maps/projects-hub.json'
import contactHubMap from './assets/maps/contact-hub.json'
import interestsHubMap from './assets/maps/interests-hub.json'
import grassImg from './assets/tilesets/grass.png'
import wallImg from './assets/tilesets/wall.png'

class GameScene extends Phaser.Scene {
  
  cursors!: Phaser.Types.Input.Keyboard.CursorKeys
  interactKey!: Phaser.Input.Keyboard.Key
  githubKey!: Phaser.Input.Keyboard.Key
  liveDemoKey!: Phaser.Input.Keyboard.Key
  openContactKey!: Phaser.Input.Keyboard.Key
  interactionZones: {
    zone: Phaser.GameObjects.Zone
    action: string
    message: string
    url: string
    targetMap: string
    targetSpawn: string
    projectId: string
    contactId: string
    interestId: string
  }[] = []
  player!: Phaser.GameObjects.Arc
  dialogueText!: Phaser.GameObjects.Text
  dialogueBackground!: Phaser.GameObjects.Rectangle
  canInteract = false
  dialogueOpen = false
  activeInteractionZone: Phaser.GameObjects.Zone | null = null
  dialogueOwnerZone: Phaser.GameObjects.Zone | null = null
  interactionMessage = 'No message found.'
  interactionAction = 'message'
  interactionUrl = ''
  interactionTargetMap = ''
  interactionTargetSpawn = 'entrance'
  interactionProjectId = ''
  interactionContactId = ''
  interactionInterestId = ''
  currentMapKey = 'test-map'
  currentSpawn = 'entrance'

  constructor() {
    super('GameScene')
  }

  init(data: { mapKey?: string; spawn?: string }) {
    if (data.mapKey) {
      this.currentMapKey = data.mapKey
    }

    if (data.spawn) {
      this.currentSpawn = data.spawn
    }
  }

  preload() {
    this.load.tilemapTiledJSON('test-map', testMap)
    this.load.tilemapTiledJSON('about-hub', testHubMap)
    this.load.tilemapTiledJSON('projects-hub', projectsHubMap)
    this.load.tilemapTiledJSON('contact-hub', contactHubMap)
    this.load.tilemapTiledJSON('interests-hub', interestsHubMap)
    this.load.image('grass', grassImg)
    this.load.image('wall', wallImg)
  }

  create() {
    this.interactionZones = []
    const map = this.make.tilemap({ key: this.currentMapKey })
    const tileset = map.addTilesetImage('grass', 'grass')
    const wallTileset = map.addTilesetImage('wall', 'wall')
    map.createLayer('Ground', tileset!, 0, 0)
    const collisionLayer = map.createLayer('Collision', wallTileset!, 0, 0)
    collisionLayer!.setCollisionByExclusion([-1])

    const spawnPoints = map.getObjectLayer('SpawnPoints')

    const spawnPoint = spawnPoints?.objects.find(
      object => object.name === this.currentSpawn
    )

    const spawnX = spawnPoint?.x ?? 640
    const spawnY = spawnPoint?.y ?? 360

    this.player = this.add.circle(spawnX, spawnY, 20, 0xff0000)
    this.physics.add.existing(this.player)
    this.physics.add.collider(this.player, collisionLayer!)

    const interactables = map.getObjectLayer('Interactables')

    interactables?.objects.forEach(object => {
      const actionProperty = object.properties?.find(
        property => property.name === 'action'
      )

      const messageProperty = object.properties?.find(
        property => property.name === 'message'
      )

      const urlProperty = object.properties?.find(
        property => property.name === 'url'
      )

      const targetMapProperty = object.properties?.find(
        property => property.name === 'targetMap'
      )

      const targetSpawnProperty = object.properties?.find(
        property => property.name === 'targetSpawn'
      )

      const projectIdProperty = object.properties?.find(
        property => property.name === 'projectId'
      )

      const contactIdProperty = object.properties?.find(
        property => property.name === 'contactId'
      )

      const interestIdProperty = object.properties?.find(
        property => property.name === 'interestId'
      )

      const interactionZone = this.add.zone(
        object.x + object.width / 2,
        object.y + object.height / 2,
        object.width,
        object.height
      )

      this.physics.add.existing(interactionZone, true)

      this.interactionZones.push({
        zone: interactionZone,
        action: actionProperty?.value ?? 'message',
        message: messageProperty?.value ?? 'No message found.',
        url: urlProperty?.value ?? '',
        targetMap: targetMapProperty?.value ?? '',
        targetSpawn: targetSpawnProperty?.value ?? 'entrance',
        projectId: projectIdProperty?.value ?? '',
        contactId: contactIdProperty?.value ?? '',
        interestId: interestIdProperty?.value ?? ''
      })

      const debugGraphics = this.add.graphics()

      debugGraphics.lineStyle(2, 0x00ff00)

      debugGraphics.strokeRect(
        object.x,
        object.y,
        object.width,
        object.height
      )
    })

    // Set camera bounds to match the size of the tilemap
    // This ensures the user does not see outside the map when moving the camera
    this.cameras.main.setBounds(
    0,
    0,
    map.widthInPixels,
    map.heightInPixels
    )
    
    this.cursors = this.input.keyboard!.createCursorKeys()

    this.interactKey = this.input.keyboard!.addKey(
      Phaser.Input.Keyboard.KeyCodes.E
    )
    this.githubKey = this.input.keyboard!.addKey(
      Phaser.Input.Keyboard.KeyCodes.G
    )
    this.liveDemoKey = this.input.keyboard!.addKey(
      Phaser.Input.Keyboard.KeyCodes.L
    )
    this.openContactKey = this.input.keyboard!.addKey(
      Phaser.Input.Keyboard.KeyCodes.O
    )

    this.add.text(100, 100, 'Hello, Phaser!')
    this.cameras.main.startFollow(this.player)


    this.dialogueBackground = this.add.rectangle(
      640,
      610,
      1200,
      180,
      0x111827
    )

    this.dialogueBackground.setScrollFactor(0)
    this.dialogueBackground.setDepth(999)
    this.dialogueBackground.setStrokeStyle(3, 0xffffff)
    this.dialogueBackground.setVisible(false)

    this.dialogueText = this.add.text(
      60,
      540,
      '',
      {
        fontSize: '20px',
        color: '#ffffff',
        wordWrap: {
          width: 1120,
          useAdvancedWrap: true
        },
        lineSpacing: 4
      }
    )

    this.dialogueText.setScrollFactor(0)
    this.dialogueText.setDepth(1000)
    this.dialogueText.setVisible(false)

  }

  closeDialogue() {
    this.dialogueText.setVisible(false)
    this.dialogueBackground.setVisible(false)
    this.dialogueOpen = false
    this.dialogueOwnerZone = null
  }


  fitDialogueText(message: string) {
    const maxHeight = 140
    const defaultFontSize = 20
    const minimumFontSize = 14

    this.dialogueText.setFontSize(defaultFontSize)
    this.dialogueText.setText(message)

    while (
      this.dialogueText.height > maxHeight &&
      Number(this.dialogueText.style.fontSize.replace('px', '')) > minimumFontSize
    ) {
      const currentFontSize = Number(
        this.dialogueText.style.fontSize.replace('px', '')
      )

      this.dialogueText.setFontSize(currentFontSize - 1)
    }
  }

  toggleDialogue(message: string) {
    if (this.dialogueOpen) {
      this.closeDialogue()
    } else {
      this.fitDialogueText(message)
      this.dialogueText.setVisible(true)
      this.dialogueBackground.setVisible(true)
      this.dialogueOpen = true
      this.dialogueOwnerZone = this.activeInteractionZone
    }
  }

  update() {
  this.canInteract = false
  this.activeInteractionZone = null

  // Check whether the player is inside an interaction zone
  for (const interactable of this.interactionZones) {
    if (this.physics.overlap(this.player, interactable.zone)) {
      this.canInteract = true
      this.activeInteractionZone = interactable.zone
      this.interactionMessage = interactable.message
      this.interactionAction = interactable.action
      this.interactionUrl = interactable.url
      this.interactionTargetMap = interactable.targetMap
      this.interactionTargetSpawn = interactable.targetSpawn
      this.interactionProjectId = interactable.projectId
      this.interactionContactId = interactable.contactId
      this.interactionInterestId = interactable.interestId
      break
    }
  }

  // Player movement
  const body = this.player.body as Phaser.Physics.Arcade.Body

  body.setVelocity(0)

  if (this.cursors.left.isDown) {
    body.setVelocityX(-200)
  }

  if (this.cursors.right.isDown) {
    body.setVelocityX(200)
  }

  if (this.cursors.up.isDown) {
    body.setVelocityY(-200)
  }

  if (this.cursors.down.isDown) {
    body.setVelocityY(200)
  }

  // Handle interactions when E is pressed
  if (
    this.canInteract &&
    Phaser.Input.Keyboard.JustDown(this.interactKey)
  ) {

      if (this.interactionAction === 'message') {
        this.toggleDialogue(this.interactionMessage)
      }

        // External website interaction
        if (
          this.interactionAction === 'link' &&
          this.interactionUrl
        ) {
          window.open(this.interactionUrl, '_blank')
        }

        // Hub transition interaction
        if (
          this.interactionAction === 'transition' &&
          this.interactionTargetMap
        ) {
          this.scene.restart({
            mapKey: this.interactionTargetMap,
            spawn: this.interactionTargetSpawn
          })
        }

        // About portfolio data interaction
        if (this.interactionAction === 'about') {
          this.toggleDialogue(aboutData.description)
        }

        if (this.interactionAction === 'project') {
          const project = getProjectById(this.interactionProjectId)

          if (project) {
            const technologies = project.technologies.join(', ')

            let projectMessage =
              `${project.title}\n` +
              `${project.description}\n` +
              `Technologies: ${technologies}`

              if (project.githubUrl) {
                projectMessage += '\n[G] Open GitHub Repository'
              }

              if (project.liveUrl) {
                projectMessage += '\n[L] Open Live Demo'
              }

              projectMessage += '\n[E] Close'

            this.toggleDialogue(projectMessage)
          } else {
            this.toggleDialogue('Project not found.')
          }
        }

        if (this.interactionAction === 'contact') {
          const contact = getContactById(this.interactionContactId)

          if (contact) {
            const contactMessage =
              `${contact.label}\n` +
              `${contact.value}\n\n` +
              `[O] Open ${contact.label}\n` +
              `[E] Close`

            this.toggleDialogue(contactMessage)
          } else {
            this.toggleDialogue('Contact not found.')
          }
        }


        // Interest interaction
        if (this.interactionAction === 'interest') {
          const interest = getInterestById(this.interactionInterestId)

          if (interest) {
            let interestMessage =
              `${interest.title}\n` +
              `Category: ${interest.category}\n` +
              `${interest.description}`

            if (interest.url) {
              interestMessage += '\n\n[O] Open External Link'
            }

            interestMessage += '\n[E] Close'

            this.toggleDialogue(interestMessage)
          } else {
            this.toggleDialogue('Interest not found.')
          }
        }

  }

  // Open the project's GitHub repository
  if (
    this.canInteract &&
    this.interactionAction === 'project' &&
    Phaser.Input.Keyboard.JustDown(this.githubKey)
  ) {
    const project = getProjectById(this.interactionProjectId)

    if (project?.githubUrl) {
      window.open(project.githubUrl, '_blank', 'noopener,noreferrer')
    }
  }

  // Open the project's live demo
  if (
    this.canInteract &&
    this.interactionAction === 'project' &&
    Phaser.Input.Keyboard.JustDown(this.liveDemoKey)
  ) {
    const project = getProjectById(this.interactionProjectId)

    if (project?.liveUrl) {
      window.open(project.liveUrl, '_blank', 'noopener,noreferrer')
    }
  }

  // Open the currently selected contact
  if (
    this.canInteract &&
    this.interactionAction === 'contact' &&
    Phaser.Input.Keyboard.JustDown(this.openContactKey)
  ) {
    const contact = getContactById(this.interactionContactId)

    if (contact) {
      if (contact.type === 'link') {
        window.open(contact.value, '_blank', 'noopener,noreferrer')
      }

      if (contact.type === 'email') {
        window.location.href = `mailto:${contact.value}`
      }
    }
    
  }

  // Open the selected interest's external link
  if (
    this.canInteract &&
    this.interactionAction === 'interest' &&
    Phaser.Input.Keyboard.JustDown(this.openContactKey)
  ) {
    const interest = getInterestById(this.interactionInterestId)

    if (interest?.url) {
      window.open(interest.url, '_blank', 'noopener,noreferrer')
    }
  }

  // Automatically close dialogue when appropriate
  if (
    this.dialogueOpen &&
    (
      !this.canInteract ||
      this.dialogueOwnerZone !== this.activeInteractionZone
    )
  ) {
    this.closeDialogue()
  }

}

}

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: 1280,
  height: 720,

  physics: {
    default: 'arcade',
    arcade: {
      debug: false // turn this on to see collision boxes for debugging
    }
  },

  scene: GameScene
}

new Phaser.Game(config)