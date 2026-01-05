/**
 * Ollama local LLM integration
 * Primary LLM solution - runs locally, completely free
 */

export interface OllamaOptions {
  model?: string
  temperature?: number
  maxTokens?: number
}

const DEFAULT_MODEL = 'llama3.1:8b'
const DEFAULT_OLLAMA_URL = 'http://localhost:11434'

export async function callOllama(
  prompt: string,
  options: OllamaOptions = {}
): Promise<string> {
  const {
    model = DEFAULT_MODEL,
    temperature = 0.7,
    maxTokens = 2000,
  } = options

  try {
    const response = await fetch(`${DEFAULT_OLLAMA_URL}/api/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        prompt,
        stream: false,
        options: {
          temperature,
          num_predict: maxTokens,
        },
      }),
    })

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.statusText}`)
    }

    const data = await response.json()
    return data.response || ''
  } catch (error) {
    console.error('Error calling Ollama:', error)
    throw error
  }
}

export async function isOllamaAvailable(): Promise<boolean> {
  try {
    const response = await fetch(`${DEFAULT_OLLAMA_URL}/api/tags`, {
      method: 'GET',
    })
    return response.ok
  } catch (error) {
    return false
  }
}

export async function listAvailableModels(): Promise<string[]> {
  try {
    const response = await fetch(`${DEFAULT_OLLAMA_URL}/api/tags`)
    if (!response.ok) {
      return []
    }
    const data = await response.json()
    return data.models?.map((m: any) => m.name) || []
  } catch (error) {
    return []
  }
}

