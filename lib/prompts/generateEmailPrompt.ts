/**
 * Prompt templates for email generation
 */

export interface EmailContext {
  professorName: string
  studentName?: string
  studentBackground?: string
  researchSummary: string
  userTemplate?: string
  researchInterests?: string[]
}

export function createGenerateEmailPrompt(context: EmailContext): string {
  const studentInfo = context.studentName
    ? `Student Name: ${context.studentName}`
    : 'Student Name: [Your Name]'

  const backgroundInfo = context.studentBackground
    ? `\nStudent Background: ${context.studentBackground}`
    : ''

  const templateNote = context.userTemplate
    ? `\n\nUser-provided template (use as inspiration, but personalize it):\n${context.userTemplate}`
    : ''

  return `You are helping an undergraduate student write a professional, personalized cold email to a professor to express interest in doing research under them.

${studentInfo}${backgroundInfo}

Professor: ${context.professorName}

Research Summary:
${context.researchSummary}
${context.researchInterests ? `\nResearch Interests: ${context.researchInterests.join(', ')}` : ''}${templateNote}

Please generate a professional email that:
1. Is concise (2-3 paragraphs maximum) - students keep it brief
2. Demonstrates genuine interest in the professor's SPECIFIC research (mention specific papers or areas)
3. Explains WHY the student wants to do research under this professor (what interests them)
4. Clearly states the request: expressing interest in research opportunities/undergraduate research
5. Includes a brief, relevant background about the student (year, major, relevant coursework/experience)
6. Shows the student has done their homework (read about the professor's work)
7. Is respectful, professional, but also shows genuine enthusiasm

The email should sound like a real undergraduate student who:
- Has researched the professor's work
- Is genuinely interested in the research area
- Wants to learn and contribute
- Is respectful but not overly formal

Format the email with:
- Subject line (e.g., "Research Opportunity Inquiry - [Topic]")
- Greeting (Dear Dr. [Name],)
- Body paragraphs (2-3 paragraphs)
- Closing (Sincerely, [Name])

Do not include placeholders - write a complete, ready-to-send email that sounds authentic.`
}

