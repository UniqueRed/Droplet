/**
 * Unified LLM interface with automatic fallback
 * Tries Ollama first, falls back to HuggingFace
 */

import { callOllama, isOllamaAvailable } from './ollama'
import { callHuggingFaceFree } from './hf'

export interface LLMOptions {
  model?: string
  temperature?: number
  maxTokens?: number
}

export async function callLLM(
  prompt: string,
  options: LLMOptions = {}
): Promise<string> {
  // Try Ollama first (local, free, fast)
  const ollamaAvailable = await isOllamaAvailable()
  
  if (ollamaAvailable) {
    try {
      return await callOllama(prompt, options)
    } catch (error) {
      console.warn('Ollama failed, falling back to HuggingFace:', error)
    }
  }

  // Fallback to HuggingFace free tier
  try {
    return await callHuggingFaceFree(prompt)
  } catch (error) {
    console.error('All LLM services failed:', error)
    throw new Error('LLM service unavailable. Please ensure Ollama is running or check HuggingFace API status.')
  }
}

