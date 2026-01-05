/**
 * OpenAlex API integration for finding researchers and their work
 * Free API: https://docs.openalex.org/
 */

export interface OpenAlexAuthor {
  id: string
  display_name: string
  orcid?: string
  works_count: number
  cited_by_count: number
  h_index?: number
  i10_index?: number
  last_known_institution?: {
    id: string
    display_name: string
    ror?: string
    country_code?: string
    type?: string
  }
  email?: string
  homepage_url?: string
  x_concepts?: Array<{
    id: string
    display_name: string
    score: number
  }>
}

export interface OpenAlexWork {
  id: string
  title: string
  display_name: string
  abstract?: string
  publication_date?: string
  authorships: Array<{
    author: {
      id: string
      display_name: string
      orcid?: string
      works_count?: number
      cited_by_count?: number
      h_index?: number
      last_known_institution?: {
        id: string
        display_name: string
        ror?: string
        country_code?: string
        type?: string
      }
      email?: string
      homepage_url?: string
    }
    author_position?: string
    is_corresponding?: boolean
  }>
  primary_location?: {
    source?: {
      display_name: string
    }
    pdf_url?: string
    landing_page_url?: string
  }
}

export async function searchAuthorsByKeyword(
  keyword: string,
  limit: number = 10
): Promise<OpenAlexAuthor[]> {
  try {
    const query = encodeURIComponent(keyword)
    // Get more results to filter from
    const url = `https://api.openalex.org/authors?search=${query}&per_page=${limit * 3}&sort=cited_by_count:desc`

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'ResearchFinder/1.0',
      },
    })

    if (!response.ok) {
      const errorText = await response.text().catch(() => '')
      console.error('OpenAlex API error:', response.status, errorText.substring(0, 200))
      throw new Error(`OpenAlex API error: ${response.statusText}`)
    }

    const data = await response.json()
    const authors = data.results || []
    
    // Filter to prioritize professors (academic institutions, more publications)
    return filterProfessors(authors).slice(0, limit)
  } catch (error) {
    console.error('Error searching OpenAlex:', error)
    // Return empty array instead of throwing to allow fallback strategies
    return []
  }
}

/**
 * Find professors by searching papers first, then extracting authors
 * This simulates how students actually find research:
 * 1. Search for papers in their area of interest
 * 2. Identify professors from those papers
 * 3. Read about those professors (get their details)
 * 4. Gather contact information
 */
export async function findProfessorsByResearchArea(
  keyword: string,
  limit: number = 20
): Promise<OpenAlexAuthor[]> {
  try {
    // Step 1: Search for recent papers in the research area (ONE API CALL)
    // Students start by searching for papers in their interest area
    // The response includes author information - we'll use that directly
    const query = encodeURIComponent(keyword)
    const worksUrl = `https://api.openalex.org/works?search=${query}&per_page=50&sort=cited_by_count:desc&filter=publication_year:>2018`
    
    const worksResponse = await fetch(worksUrl, {
      headers: {
        'User-Agent': 'ResearchFinder/1.0',
      },
    })

    if (!worksResponse.ok) {
      const errorText = await worksResponse.text().catch(() => '')
      console.error('OpenAlex works API error:', worksResponse.status, errorText.substring(0, 200))
      return []
    }

    const worksData = await worksResponse.json()
    const works = worksData.results || []
    
    if (works.length === 0) {
      return []
    }

    // Step 2: Extract authors from papers (data is already in the response - NO extra API calls!)
    // Students look at who wrote these papers - the author info is right there
    const authorMap = new Map<string, { author: any; frequency: number; works: any[] }>()

    for (const work of works) {
      if (work.authorships && work.authorships.length > 0) {
        // Prioritize first authors and corresponding authors (usually professors/PIs)
        for (const authorship of work.authorships) {
          const author = authorship.author
          if (author && author.id) {
            // Prioritize first authors and corresponding authors
            const isFirstAuthor = authorship.author_position === 'first' || work.authorships.indexOf(authorship) === 0
            const isCorresponding = authorship.is_corresponding
            const priority = (isFirstAuthor ? 2 : 0) + (isCorresponding ? 2 : 0) + 1
            
            const existing = authorMap.get(author.id)
            if (existing) {
              existing.frequency += priority
              existing.works.push(work)
            } else {
              // Author data is already in the response - use it directly!
              // This is how students do it - they see the author info in the paper
              authorMap.set(author.id, {
                author: author,
                frequency: priority,
                works: [work]
              })
            }
          }
        }
      }
    }

    // Step 3: Use author data from papers directly (students work with what they find)
    // Only make API calls for top candidates if we need more info
    const sortedAuthors = Array.from(authorMap.entries())
      .sort((a, b) => b[1].frequency - a[1].frequency)
      .slice(0, limit * 2)

    const professors: OpenAlexAuthor[] = []
    
    // Use the author data from papers - it's already there!
    // Students don't make 20+ API calls - they work with what they find
    for (const [authorId, data] of sortedAuthors) {
      const authorFromPaper = data.author
      
      if (authorFromPaper && authorFromPaper.display_name) {
        // Build professor profile from paper data (what students see)
        const professor: OpenAlexAuthor = {
          id: authorId,
          display_name: authorFromPaper.display_name,
          orcid: authorFromPaper.orcid,
          works_count: authorFromPaper.works_count || 0,
          cited_by_count: authorFromPaper.cited_by_count || 0,
          h_index: authorFromPaper.h_index,
          i10_index: authorFromPaper.i10_index,
          last_known_institution: authorFromPaper.last_known_institution,
          homepage_url: authorFromPaper.homepage_url,
          email: authorFromPaper.email,
        }
        
        professors.push(professor)
      }
      
      if (professors.length >= limit) break
    }

    // Step 4: Filter to professors only (academic institutions)
    return filterProfessors(professors).slice(0, limit)
  } catch (error) {
    console.error('Error finding professors by research area:', error)
    return []
  }
}

/**
 * Filter authors to prioritize professors
 * Criteria:
 * - Has academic institution (university)
 * - Has sufficient publications (professors publish more)
 * - Has homepage (professors usually have academic pages)
 */
function filterProfessors(authors: OpenAlexAuthor[]): OpenAlexAuthor[] {
  return authors
    .filter((author) => {
      // Must have an institution
      if (!author.last_known_institution) return false
      
      const institution = author.last_known_institution.display_name.toLowerCase()
      
      // Prioritize universities and academic institutions
      const isAcademic = 
        institution.includes('university') ||
        institution.includes('college') ||
        institution.includes('institute') ||
        institution.includes('school') ||
        institution.includes('academy')
      
      if (!isAcademic) return false
      
      // Filter out companies and non-academic institutions
      const isNotCompany = 
        !institution.includes('company') &&
        !institution.includes('corporation') &&
        !institution.includes('inc.') &&
        !institution.includes('ltd')
      
      return isNotCompany
    })
    .sort((a, b) => {
      // Sort by multiple criteria
      // 1. Has homepage (professors usually have academic pages)
      const aHasHomepage = a.homepage_url ? 1 : 0
      const bHasHomepage = b.homepage_url ? 1 : 0
      if (aHasHomepage !== bHasHomepage) {
        return bHasHomepage - aHasHomepage
      }
      
      // 2. Number of publications (professors publish more)
      if (a.works_count !== b.works_count) {
        return b.works_count - a.works_count
      }
      
      // 3. Citation count
      return (b.cited_by_count || 0) - (a.cited_by_count || 0)
    })
}

export async function getAuthorWorks(
  authorId: string,
  limit: number = 3
): Promise<OpenAlexWork[]> {
  try {
    const url = `https://api.openalex.org/works?filter=author.id:${authorId}&per_page=${limit}&sort=cited_by_count:desc`

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'ResearchFinder/1.0',
      },
    })

    if (!response.ok) {
      throw new Error(`OpenAlex API error: ${response.statusText}`)
    }

    const data = await response.json()
    return data.results || []
  } catch (error) {
    console.error('Error fetching author works:', error)
    throw error
  }
}

export async function getAuthorDetails(authorId: string): Promise<OpenAlexAuthor | null> {
  try {
    const url = `https://api.openalex.org/authors/${authorId}`

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'ResearchFinder/1.0',
      },
    })

    if (!response.ok) {
      return null
    }

    const author = await response.json()
    
    // Verify this is likely a professor (has academic institution)
    if (author.last_known_institution) {
      const institution = author.last_known_institution.display_name.toLowerCase()
      const isAcademic = 
        institution.includes('university') ||
        institution.includes('college') ||
        institution.includes('institute') ||
        institution.includes('school')
      
      if (!isAcademic) {
        return null // Not an academic institution
      }
    }
    
    return author
  } catch (error) {
    console.error('Error fetching author details:', error)
    return null
  }
}

