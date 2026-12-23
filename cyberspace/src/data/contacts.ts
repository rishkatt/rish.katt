export interface PortfolioContact {
  id: string
  label: string
  value: string
  type: 'link' | 'email'
}


export const contactsData: PortfolioContact[] = [
  {
    id: 'github',
    label: 'GitHub',
    value: 'https://github.com/rishkatt',
    type: 'link'
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    value: 'https://www.linkedin.com/in/rishabkatteri',
    type: 'link'
  }
]

export function getContactById(id: string): PortfolioContact | undefined {
  return contactsData.find(contact => contact.id === id)
}
