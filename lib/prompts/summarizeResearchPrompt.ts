/**
 * Prompt templates for research summarization
 */

export interface ResearchContext {
  professorName: string
  papers: Array<{
    title: string
    abstract?: string
    year?: number
  }>
  bio?: string
  researchInterests?: string[]
}

export function createSummarizeResearchPrompt(context: ResearchContext): string {
  const papersText = context.papers
    .map((paper, i) => {
      return `${i + 1}. "${paper.title}"${paper.year ? ` (${paper.year})` : ''}
${paper.abstract ? `   Abstract: ${paper.abstract}` : ''}`
    })
    .join('\n\n')

  const interestsText = context.researchInterests
    ? `Research Interests: ${context.researchInterests.join(', ')}`
    : ''

  return `You are a research assistant helping a student understand a professor's research work.

Professor: ${context.professorName}
${interestsText ? interestsText + '\n' : ''}
${context.bio ? `Bio: ${context.bio}\n` : ''}

Recent Papers:
${papersText}

Please provide a concise summary (2-3 paragraphs) that:
1. Describes the professor's main research focus and contributions
2. Highlights key themes across their recent work
3. Explains the significance and potential applications

Write in clear, accessible language suitable for an undergraduate student.`
}

