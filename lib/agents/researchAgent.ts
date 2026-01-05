/**
 * Research Agent - Orchestrates the research finding workflow
 */

import { searchAuthorsByKeyword, getAuthorDetails, findProfessorsByResearchArea, OpenAlexAuthor } from '../search/openalex'
import { scrapeProfessorHomepage } from '../scraper/extractProfessor'
import { fetchPapersFromMultipleSources, UnifiedPaper } from '../papers/fetchPapers'
import { callLLM } from '../llm'
import { createSummarizeResearchPrompt } from '../prompts/summarizeResearchPrompt'

export interface ProfessorProfile {
  id: string
  name: string
  email?: string
  homepage?: string
  institution?: string
  department?: string
  bio?: string
  researchInterests?: string[]
  hIndex?: number
  citedByCount?: number
  papers: UnifiedPaper[]
  researchSummary?: string
  source: 'openalex' | 'semanticscholar'
}

export interface ResearchAgentInput {
  researchInterests: string
  limit?: number
}

export async function findProfessors(
  input: ResearchAgentInput
): Promise<ProfessorProfile[]> {
  const { researchInterests, limit = 20 } = input

  try {
    // Parse multiple topics if comma-separated
    const topics = researchInterests
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0)

    // Search for professors using multiple strategies
    const allAuthors: OpenAlexAuthor[] = []
    const seenIds = new Set<string>()

    // PRIMARY STRATEGY: Find professors by searching papers (how students actually do it)
    // Students: 1) Search papers in their interest area, 2) Identify authors, 3) Research those professors
    try {
      const paperBasedProfessors = await findProfessorsByResearchArea(researchInterests, limit)
      for (const author of paperBasedProfessors) {
        if (!seenIds.has(author.id)) {
          allAuthors.push(author)
          seenIds.add(author.id)
        }
      }
    } catch (error) {
      console.error('Error with paper-based search:', error)
    }

    // If we found professors, use them. Only use fallback if we found nothing.
    // Students don't keep searching if they already found good professors
    if (allAuthors.length === 0) {
      // Fallback: Try direct author search (students might also search by name)
      try {
        const fullQueryAuthors = await searchAuthorsByKeyword(researchInterests, limit)
        for (const author of fullQueryAuthors) {
          if (!seenIds.has(author.id)) {
            allAuthors.push(author)
            seenIds.add(author.id)
          }
        }
      } catch (error) {
        console.error('Error with direct author search:', error)
      }
    }

    // Final filtering and sorting
    // Prioritize: has homepage > works count > citation count
    const authors = allAuthors
      .sort((a, b) => {
        // First: prioritize those with homepages (professors usually have academic pages)
        const aHasHomepage = a.homepage_url ? 1 : 0
        const bHasHomepage = b.homepage_url ? 1 : 0
        if (aHasHomepage !== bHasHomepage) {
          return bHasHomepage - aHasHomepage
        }
        
        // Second: more publications
        if (a.works_count !== b.works_count) {
          return b.works_count - a.works_count
        }
        
        // Third: citation count
        return (b.cited_by_count || 0) - (a.cited_by_count || 0)
      })
      .slice(0, limit)

    const profiles: ProfessorProfile[] = []

    for (const author of authors) {
      try {
        // Get detailed author info
        const details = await getAuthorDetails(author.id) || author

        // Scrape homepage if available
        let scrapedInfo = null
        if (details.homepage_url) {
          scrapedInfo = await scrapeProfessorHomepage(details.homepage_url)
        }

        // Fetch papers
        const papers = await fetchPapersFromMultipleSources(
          author.id,
          details.display_name
        )

        // Combine information
        const profile: ProfessorProfile = {
          id: author.id,
          name: scrapedInfo?.name || details.display_name,
          email: scrapedInfo?.email || details.email,
          homepage: scrapedInfo?.homepage || details.homepage_url,
          institution: scrapedInfo?.institution || details.last_known_institution?.display_name,
          department: scrapedInfo?.department,
          bio: scrapedInfo?.bio,
          researchInterests: scrapedInfo?.researchInterests,
          hIndex: details.h_index,
          citedByCount: details.cited_by_count,
          papers,
          source: 'openalex',
        }

        profiles.push(profile)
      } catch (error) {
        console.error(`Error processing author ${author.id}:`, error)
        // Continue with next author
      }
    }

    return profiles
  } catch (error) {
    console.error('Error in research agent:', error)
    throw error
  }
}

export async function summarizeResearch(
  profile: ProfessorProfile
): Promise<string> {
  // If no papers, return basic summary
  if (profile.papers.length === 0) {
    return `Professor ${profile.name}${profile.institution ? ` at ${profile.institution}` : ''}${profile.researchInterests && profile.researchInterests.length > 0 ? ` focuses on ${profile.researchInterests.slice(0, 3).join(', ')}.` : '.'}`
  }

  try {
    // Try LLM first
    const prompt = createSummarizeResearchPrompt({
      professorName: profile.name,
      papers: profile.papers.map((p) => ({
        title: p.title,
        abstract: p.abstract,
        year: p.year,
      })),
      bio: profile.bio,
      researchInterests: profile.researchInterests,
    })

    const summary = await callLLM(prompt, {
      temperature: 0.7,
      maxTokens: 500,
    })

    return summary
  } catch (error) {
    // Fallback: Generate summary from papers without LLM
    console.warn('LLM unavailable, generating summary from papers:', error)
    return generateSummaryFromPapers(profile)
  }
}

function generateSummaryFromPapers(profile: ProfessorProfile): string {
  const papers = profile.papers.slice(0, 3)
  const paperTitles = papers.map((p) => `"${p.title}"`).join(', ')
  
  let summary = `${profile.name}${profile.institution ? ` at ${profile.institution}` : ''} has published research in ${profile.researchInterests && profile.researchInterests.length > 0 ? profile.researchInterests.slice(0, 3).join(', ') : 'their field'}. `

  if (papers.length > 0) {
    summary += `Recent work includes: ${paperTitles}. `
    
    // Extract common themes from abstracts
    const abstracts = papers
      .map((p) => p.abstract)
      .filter((a): a is string => !!a)
      .join(' ')
    
    if (abstracts.length > 100) {
      // Find common keywords
      const words = abstracts.toLowerCase().split(/\s+/)
      const wordFreq: Record<string, number> = {}
      words.forEach((word) => {
        if (word.length > 4) {
          wordFreq[word] = (wordFreq[word] || 0) + 1
        }
      })
      
      const topWords = Object.entries(wordFreq)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([word]) => word)
      
      if (topWords.length > 0) {
        summary += `Key research themes include: ${topWords.join(', ')}.`
      }
    }
  }

  return summary
}

export async function enrichProfilesWithSummaries(
  profiles: ProfessorProfile[]
): Promise<ProfessorProfile[]> {
  // Always generate summaries, even without papers
  const enriched = await Promise.all(
    profiles.map(async (profile) => {
      try {
        const summary = await summarizeResearch(profile)
        return { ...profile, researchSummary: summary }
      } catch (error) {
        console.error(`Error summarizing for ${profile.name}:`, error)
        // Return with basic summary
        return {
          ...profile,
          researchSummary: `${profile.name}${profile.institution ? ` at ${profile.institution}` : ''}${profile.researchInterests && profile.researchInterests.length > 0 ? ` - Research interests: ${profile.researchInterests.slice(0, 3).join(', ')}` : ''}`,
        }
      }
    })
  )

  return enriched
}

