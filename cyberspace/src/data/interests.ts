export interface PortfolioInterest {
  id: string
  title: string
  category: string
  description: string
  url: string
}


export const interestsData: PortfolioInterest[] = [
  {
    id: 'movies',
    title: 'Movies',
    category: 'Entertainment',
    description: 'I enjoy watching and discovering films.',
    url: 'https://letterboxd.com/_Ragnarok_/'
  },
  {
    id: 'gaming',
    title: 'Video Games',
    category: 'Gaming',
    description: 'I enjoy exploring games and interactive worlds.',
    url: ''
  },
  {
    id: 'travel',
    title: 'Travel',
    category: 'Lifestyle',
    description: 'I enjoy exploring new places and cultures.',
    url: ''
  }
]


export function getInterestById(
  id: string
): PortfolioInterest | undefined {
  return interestsData.find(interest => interest.id === id)
}
