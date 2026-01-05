/**
 * Professor homepage scraper using Cheerio
 * Falls back to Python scraper if needed
 * 
 * Note: Cheerio is server-side only - this file should only be imported in API routes
 */

import * as cheerio from 'cheerio'

export interface ProfessorInfo {
  name: string
  email?: string
  homepage?: string
  bio?: string
  researchInterests?: string[]
  department?: string
  institution?: string
}

export async function scrapeProfessorHomepage(
  url: string
): Promise<ProfessorInfo | null> {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    })

    if (!response.ok) {
      return null
    }

    const html = await response.text()
    const $ = cheerio.load(html)

    // Extract email (common patterns)
    const emailMatch = html.match(/[\w.-]+@[\w.-]+\.\w+/)
    const email = emailMatch ? emailMatch[0] : undefined

    // Extract name from title or h1
    const name =
      $('h1').first().text().trim() ||
      $('title').text().split('|')[0].trim() ||
      ''

    // Extract bio/description
    const bio =
      $('p').first().text().trim() ||
      $('.bio').text().trim() ||
      $('.about').text().trim() ||
      ''

    // Extract research interests (look for common patterns)
    const researchText =
      $('.research').text() ||
      $('.interests').text() ||
      $('[class*="research"]').text() ||
      ''
    const researchInterests = researchText
      .split(/[,;]/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
      .slice(0, 10)

    // Extract department/institution
    const department =
      $('[class*="department"]').text().trim() ||
      $('[class*="affiliation"]').text().trim() ||
      ''

    return {
      name: name || 'Unknown',
      email,
      homepage: url,
      bio: bio || undefined,
      researchInterests: researchInterests.length > 0 ? researchInterests : undefined,
      department: department || undefined,
    }
  } catch (error) {
    console.error('Error scraping professor homepage:', error)
    return null
  }
}

/**
 * Simple regex-based parsing fallback
 */
function parseWithRegex(html: string, url: string): ProfessorInfo {
  // Extract email
  const emailMatch = html.match(/[\w.-]+@[\w.-]+\.\w+/)
  const email = emailMatch ? emailMatch[0] : undefined

  // Extract name from title tag
  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i)
  const name = titleMatch
    ? titleMatch[1].split('|')[0].trim()
    : 'Unknown'

  // Extract basic info
  const bioMatch = html.match(/<p[^>]*>([^<]{50,500})<\/p>/i)
  const bio = bioMatch ? bioMatch[1].trim() : undefined

  return {
    name,
    email,
    homepage: url,
    bio,
  }
}

/**
 * Fallback to Python scraper if Cheerio fails
 */
export async function scrapeWithPython(url: string): Promise<ProfessorInfo | null> {
  try {
    // This would call the Python scraper via HTTP or child_process
    // For now, return null to indicate fallback needed
    const response = await fetch('http://localhost:8000/scrape', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    })

    if (!response.ok) {
      return null
    }

    return await response.json()
  } catch (error) {
    console.error('Python scraper not available:', error)
    return null
  }
}

