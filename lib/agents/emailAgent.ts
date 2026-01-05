/**
 * Email Generation Agent
 */

import { callLLM } from '../llm'
import { createGenerateEmailPrompt } from '../prompts/generateEmailPrompt'
import { ProfessorProfile } from './researchAgent'

export interface EmailGenerationInput {
  professorProfile: ProfessorProfile
  studentName?: string
  studentBackground?: string
  userTemplate?: string
}

export async function generateEmail(
  input: EmailGenerationInput
): Promise<string> {
  const { professorProfile, studentName, studentBackground, userTemplate } = input

  if (!professorProfile.researchSummary) {
    throw new Error('Research summary required for email generation')
  }

  const prompt = createGenerateEmailPrompt({
    professorName: professorProfile.name,
    studentName,
    studentBackground,
    researchSummary: professorProfile.researchSummary,
    userTemplate,
    researchInterests: professorProfile.researchInterests,
  })

  try {
    const email = await callLLM(prompt, {
      temperature: 0.8,
      maxTokens: 800,
    })

    return email
  } catch (error) {
    console.error('Error generating email:', error)
    throw error
  }
}

