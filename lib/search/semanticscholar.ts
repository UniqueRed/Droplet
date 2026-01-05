/**
 * Semantic Scholar API integration
 * Free API: https://api.semanticscholar.org/
 */

export interface SemanticScholarAuthor {
  authorId: string
  name: string
  url?: string
  hIndex?: number
  papers?: Array<{
    paperId: string
    title: string
    abstract?: string
    year?: number
    citationCount?: number
  }>
}

export interface SemanticScholarPaper {
  paperId: string
  title: string
  abstract?: string
  authors: Array<{
    authorId: string
    name: string
  }>
  year?: number
  citationCount?: number
  url?: string
  venue?: string
}

export async function searchAuthors(
  query: string,
  limit: number = 10
): Promise<SemanticScholarAuthor[]> {
  try {
    const url = `https://api.semanticscholar.org/graph/v1/author/search?query=${encodeURIComponent(query)}&limit=${limit}&fields=name,url,hIndex`

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'ResearchFinder/1.0',
      },
    })

    if (!response.ok) {
      throw new Error(`Semantic Scholar API error: ${response.statusText}`)
    }

    const data = await response.json()
    return data.data || []
  } catch (error) {
    console.error('Error searching Semantic Scholar:', error)
    throw error
  }
}

export async function getAuthorPapers(
  authorId: string,
  limit: number = 3
): Promise<SemanticScholarPaper[]> {
  try {
    const url = `https://api.semanticscholar.org/graph/v1/author/${authorId}/papers?limit=${limit}&fields=title,abstract,authors,year,citationCount,url,venue`

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'ResearchFinder/1.0',
      },
    })

    if (!response.ok) {
      throw new Error(`Semantic Scholar API error: ${response.statusText}`)
    }

    const data = await response.json()
    return data.data || []
  } catch (error) {
    console.error('Error fetching author papers:', error)
    throw error
  }
}

