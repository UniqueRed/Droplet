/**
 * Unified paper fetching from multiple sources
 */

import { getAuthorWorks, OpenAlexWork } from '../search/openalex'
import { getAuthorPapers, SemanticScholarPaper } from '../search/semanticscholar'
import { searchArxiv, ArxivPaper } from '../search/arxiv'

export interface UnifiedPaper {
  id: string
  title: string
  abstract?: string
  authors: string[]
  year?: number
  citationCount?: number
  url?: string
  source: 'openalex' | 'semanticscholar' | 'arxiv'
}

export async function fetchPapersForAuthor(
  authorId: string,
  authorName: string,
  source: 'openalex' | 'semanticscholar' | 'arxiv' = 'openalex'
): Promise<UnifiedPaper[]> {
  try {
    switch (source) {
      case 'openalex':
        const openAlexWorks = await getAuthorWorks(authorId, 3)
        return openAlexWorks.map((work) => ({
          id: work.id,
          title: work.display_name || work.title,
          abstract: work.abstract || undefined,
          authors: work.authorships.map((a) => a.author.display_name),
          url: work.primary_location?.landing_page_url || work.primary_location?.pdf_url,
          source: 'openalex' as const,
        }))

      case 'semanticscholar':
        const ssPapers = await getAuthorPapers(authorId, 3)
        return ssPapers.map((paper) => ({
          id: paper.paperId,
          title: paper.title,
          abstract: paper.abstract || undefined,
          authors: paper.authors.map((a) => a.name),
          year: paper.year,
          citationCount: paper.citationCount,
          url: paper.url,
          source: 'semanticscholar' as const,
        }))

      case 'arxiv':
        // Search by author name for arXiv - use proper format
        // arXiv format: au:LastName_FirstName or au:"Full Name"
        const nameParts = authorName.trim().split(/\s+/)
        const lastName = nameParts[nameParts.length - 1] || authorName
        const arxivQuery = `au:"${lastName}"`
        try {
          const arxivPapers = await searchArxiv(arxivQuery, 3)
          return arxivPapers.map((paper) => ({
            id: paper.id,
            title: paper.title,
            abstract: paper.summary,
            authors: paper.authors,
            url: paper.pdf_url,
            source: 'arxiv' as const,
          }))
        } catch (error) {
          // If arXiv fails, return empty array
          console.warn(`arXiv search failed for ${authorName}:`, error)
          return []
        }

      default:
        return []
    }
  } catch (error) {
    console.error('Error fetching papers:', error)
    return []
  }
}

export async function fetchPapersFromMultipleSources(
  authorId: string,
  authorName: string
): Promise<UnifiedPaper[]> {
  const sources: Array<'openalex' | 'semanticscholar' | 'arxiv'> = [
    'openalex',
    'semanticscholar',
    'arxiv',
  ]

  const allPapers: UnifiedPaper[] = []
  const promises: Promise<UnifiedPaper[]>[] = []

  // Try all sources in parallel for better performance
  for (const source of sources) {
    promises.push(
      fetchPapersForAuthor(authorId, authorName, source).catch((error) => {
        console.warn(`Error fetching from ${source}:`, error)
        return [] // Return empty array on error
      })
    )
  }

  const results = await Promise.all(promises)
  for (const papers of results) {
    allPapers.push(...papers)
  }

  // Deduplicate by title similarity
  const uniquePapers = deduplicatePapers(allPapers)
  
  // Prioritize papers with abstracts
  const withAbstracts = uniquePapers.filter((p) => p.abstract && p.abstract.length > 50)
  const withoutAbstracts = uniquePapers.filter((p) => !p.abstract || p.abstract.length <= 50)
  
  // Return up to 3 papers, prioritizing those with abstracts
  return [...withAbstracts, ...withoutAbstracts].slice(0, 3)
}

function deduplicatePapers(papers: UnifiedPaper[]): UnifiedPaper[] {
  const seen = new Set<string>()
  const unique: UnifiedPaper[] = []

  for (const paper of papers) {
    const normalizedTitle = paper.title.toLowerCase().trim()
    if (!seen.has(normalizedTitle)) {
      seen.add(normalizedTitle)
      unique.push(paper)
    }
  }

  return unique
}

