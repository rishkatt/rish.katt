import { aboutData } from '../data/about'
import { getProjectById } from '../data/projects'
import { getContactById } from '../data/contacts'
import { getInterestById } from '../data/interests'
import type { InteractionInput } from '../input/controls'
import type { DialogueBox } from '../ui/DialogueBox'
import { isMapKey, type MapKey } from '../world/maps'
import type { InteractionZone } from './interactionZones'

function openExternalLink(url: string): void {
  window.open(url, '_blank', 'noopener,noreferrer')
}

export class InteractionSystem {
  private dialogueOwner: InteractionZone | null = null
  private readonly dialogue: DialogueBox
  private readonly transitionTo: (mapKey: MapKey, spawn: string) => void

  constructor(dialogue: DialogueBox, transitionTo: (mapKey: MapKey, spawn: string) => void) {
    this.dialogue = dialogue
    this.transitionTo = transitionTo
  }

  update(active: InteractionZone | null, input: InteractionInput): void {
    // Close the previous dialogue before handling input in a different zone.
    if (this.dialogueOwner && this.dialogueOwner !== active) {
      this.closeDialogue()
    }

    if (!active) return
    if (!input.interact && !input.github && !input.liveDemo && !input.openLink) return

    switch (active.action) {
      case 'message':
        if (input.interact) this.toggleDialogue(active, active.message)
        break
      case 'link':
        if (input.interact && active.url) openExternalLink(active.url)
        break
      case 'transition':
        if (input.interact && active.targetMap) {
          if (isMapKey(active.targetMap)) {
            this.closeDialogue()
            this.transitionTo(active.targetMap, active.targetSpawn)
          } else {
            console.warn(`Unknown target map: "${active.targetMap}".`)
          }
        }
        break
      case 'about':
        if (input.interact) this.toggleDialogue(active, aboutData.description)
        break
      case 'project':
        this.handleProject(active, input)
        break
      case 'contact':
        this.handleContact(active, input)
        break
      case 'interest':
        this.handleInterest(active, input)
        break
    }
  }

  private handleProject(
    active: Extract<InteractionZone, { action: 'project' }>,
    input: InteractionInput,
  ): void {
    if (!input.interact && !input.github && !input.liveDemo) return
    const project = getProjectById(active.projectId)

    if (!project) {
      if (input.interact) this.toggleDialogue(active, 'Project not found.')
      return
    }

    if (input.interact) {
      const lines = [
        project.title,
        project.description,
        `Technologies: ${project.technologies.join(', ')}`,
      ]

      if (project.githubUrl) lines.push('[G] Open GitHub Repository')
      if (project.liveUrl) lines.push('[L] Open Live Demo')
      lines.push('[E] Close')

      this.toggleDialogue(active, lines.join('\n'))
    }

    if (input.github && project.githubUrl) openExternalLink(project.githubUrl)
    if (input.liveDemo && project.liveUrl) openExternalLink(project.liveUrl)
  }

  private handleContact(
    active: Extract<InteractionZone, { action: 'contact' }>,
    input: InteractionInput,
  ): void {
    if (!input.interact && !input.openLink) return
    const contact = getContactById(active.contactId)

    if (!contact) {
      if (input.interact) this.toggleDialogue(active, 'Contact not found.')
      return
    }

    if (input.interact) {
      const lines = [contact.label, contact.value, '', `[O] Open ${contact.label}`, '[E] Close']
      this.toggleDialogue(active, lines.join('\n'))
    }

    if (input.openLink) {
      if (contact.type === 'link') openExternalLink(contact.value)
      if (contact.type === 'email') window.location.href = `mailto:${contact.value}`
    }
  }

  private handleInterest(
    active: Extract<InteractionZone, { action: 'interest' }>,
    input: InteractionInput,
  ): void {
    if (!input.interact && !input.openLink) return
    const interest = getInterestById(active.interestId)

    if (!interest) {
      if (input.interact) this.toggleDialogue(active, 'Interest not found.')
      return
    }

    if (input.interact) {
      const lines = [interest.title, `Category: ${interest.category}`, interest.description]
      if (interest.url) lines.push('', '[O] Open External Link')
      lines.push('[E] Close')

      this.toggleDialogue(active, lines.join('\n'))
    }

    if (input.openLink && interest.url) openExternalLink(interest.url)
  }

  private toggleDialogue(owner: InteractionZone, message: string): void {
    if (this.dialogueOwner === owner) {
      this.closeDialogue()
      return
    }

    this.dialogue.show(message)
    this.dialogueOwner = owner
  }

  private closeDialogue(): void {
    this.dialogue.hide()
    this.dialogueOwner = null
  }
}
