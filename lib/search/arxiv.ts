/**
 * arXiv API integration
 * Free API: https://arxiv.org/help/api/user-manual
 */

export interface ArxivPaper {
  id: string
  title: string
  summary: string
  authors: string[]
  published: string
  updated?: string
  pdf_url: string
  primary_category?: string
}

export async function searchArxiv(
  query: string,
  maxResults: number = 10
): Promise<ArxivPaper[]> {
  try {
    // arXiv API expects specific query format
    // For author search: au:LastName or au:"Full Name"
    // For general search: all:term
    const searchQuery = query.startsWith('au:') || query.startsWith('all:')
      ? query
      : `all:${query}`
    
    const url = `http://export.arxiv.org/api/query?search_query=${encodeURIComponent(searchQuery)}&start=0&max_results=${maxResults}&sortBy=submittedDate&sortOrder=descending`

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'ResearchFinder/1.0 (contact@example.com)',
      },
    })

    if (!response.ok) {
      // Try to get error details
      const text = await response.text()
      console.error('arXiv API error:', response.status, text.substring(0, 200))
      throw new Error(`arXiv API error: ${response.statusText}`)
    }

    const xmlText = await response.text()
    
    // Check if response contains error
    if (xmlText.includes('<opensearch:totalResults>0</opensearch:totalResults>')) {
      return [] // No results, not an error
    }
    
    return parseArxivXML(xmlText)
  } catch (error) {
    console.error('Error searching arXiv:', error)
    // Return empty array instead of throwing to allow fallback
    return []
  }
}

function parseArxivXML(xmlText: string): ArxivPaper[] {
  const papers: ArxivPaper[] = []
  
  // Simple regex-based parsing for Node.js (no DOMParser)
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/g
  let match

  while ((match = entryRegex.exec(xmlText)) !== null) {
    const entry = match[1]
    
    const idMatch = entry.match(/<id>(.*?)<\/id>/)
    const titleMatch = entry.match(/<title>(.*?)<\/title>/)
    const summaryMatch = entry.match(/<summary>(.*?)<\/summary>/)
    const publishedMatch = entry.match(/<published>(.*?)<\/published>/)
    const updatedMatch = entry.match(/<updated>(.*?)<\/updated>/)
    const categoryMatch = entry.match(/<category[^>]*term="([^"]*)"[^>]*scheme="http:\/\/arxiv\.org\/schemas\/atom"[^>]*\/>/)
    
    const authors: string[] = []
    const authorRegex = /<author>[\s\S]*?<name>(.*?)<\/name>[\s\S]*?<\/author>/g
    let authorMatch
    while ((authorMatch = authorRegex.exec(entry)) !== null) {
      authors.push(authorMatch[1])
    }

    if (idMatch && titleMatch) {
      const id = idMatch[1].replace('http://arxiv.org/abs/', '')
      papers.push({
        id,
        title: titleMatch[1].trim().replace(/\s+/g, ' '),
        summary: summaryMatch ? summaryMatch[1].trim().replace(/\s+/g, ' ') : '',
        authors,
        published: publishedMatch ? publishedMatch[1] : '',
        updated: updatedMatch ? updatedMatch[1] : undefined,
        pdf_url: `http://arxiv.org/pdf/${id}.pdf`,
        primary_category: categoryMatch ? categoryMatch[1] : undefined,
      })
    }
  }

  return papers
}

