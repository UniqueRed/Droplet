/**
 * HuggingFace free inference API fallback
 * Used when Ollama is not available
 */

const HF_API_URL = 'https://api-inference.huggingface.co/models'

export interface HuggingFaceOptions {
  model?: string
  maxLength?: number
  temperature?: number
}

const DEFAULT_MODEL = 'mistralai/Mistral-7B-Instruct-v0.2'

export async function callHuggingFace(
  prompt: string,
  options: HuggingFaceOptions = {}
): Promise<string> {
  const {
    model = DEFAULT_MODEL,
    maxLength = 500,
    temperature = 0.7,
  } = options

  try {
    // Note: Free tier has rate limits and may require API key
    // For production, consider using a free model that doesn't require auth
    const response = await fetch(`${HF_API_URL}/${model}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Add Authorization header if you have a free HF token
        // 'Authorization': `Bearer ${process.env.HF_API_KEY}`
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: {
          max_new_tokens: maxLength,
          temperature,
          return_full_text: false,
        },
      }),
    })

    if (!response.ok) {
      // If model is loading, wait and retry
      if (response.status === 503) {
        const retryAfter = response.headers.get('Retry-After')
        if (retryAfter) {
          await new Promise((resolve) =>
            setTimeout(resolve, parseInt(retryAfter) * 1000)
          )
          return callHuggingFace(prompt, options)
        }
      }
      throw new Error(`HuggingFace API error: ${response.statusText}`)
    }

    const data = await response.json()
    
    // Handle different response formats
    if (Array.isArray(data) && data[0]?.generated_text) {
      return data[0].generated_text
    }
    if (data.generated_text) {
      return data.generated_text
    }
    if (typeof data === 'string') {
      return data
    }

    throw new Error('Unexpected response format from HuggingFace')
  } catch (error) {
    console.error('Error calling HuggingFace:', error)
    throw error
  }
}

/**
 * Alternative: Use a free model that doesn't require authentication
 */
export async function callHuggingFaceFree(
  prompt: string
): Promise<string> {
  // Use a smaller, free model like GPT-2 or T5
  const freeModel = 'gpt2'
  
  try {
    const response = await fetch(`${HF_API_URL}/${freeModel}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: {
          max_new_tokens: 200,
          return_full_text: false,
        },
      }),
    })

    if (!response.ok) {
      throw new Error(`HuggingFace API error: ${response.statusText}`)
    }

    const data = await response.json()
    if (Array.isArray(data) && data[0]?.generated_text) {
      return data[0].generated_text
    }
    return JSON.stringify(data)
  } catch (error) {
    console.error('Error calling HuggingFace free:', error)
    throw error
  }
}

