import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from '@google/generative-ai'

const API_KEY = "AIzaSyAJDroK8pFsLy83n-uvxWzEFb5wvrbzBw4"
const MODEL_NAME ='gemini-2.0-flash'
let genAI = null
let model = null

function ensureClient() {
  if (!API_KEY) return null
  if (!genAI) {
    genAI = new GoogleGenerativeAI(API_KEY)
    model = genAI.getGenerativeModel({ model: MODEL_NAME })
  }
  return model
}

export async function fetchGeminiResponse(prompt) {
  const client = ensureClient()
  if (!client) {
    return await fallbackResponse(prompt)
  }
  try {
    // Simpler SDK path; lets the SDK build contents internally
    const result = await client.generateContent({
      contents: [
        { role: 'user', parts: [{ text: prompt }] },
      ],
      generationConfig: {
        temperature: 0.7,
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 2048,
      },
      safetySettings: [
        { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
        { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
        { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
        { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE },
      ],
    })
    const text = typeof result?.response?.text === 'function' ? result.response.text() : ''
    if (text && typeof text === 'string') return text
    return await fallbackResponse(prompt)
  } catch (err) {
    const msg = extractGeminiError(err)
    throw new Error(msg)
  }
}

function extractGeminiError(err) {
  try {
    if (!err) return 'Unknown error.'
    if (typeof err === 'string') return err
    if (err.message) return err.message
    if (err.response?.status) return `HTTP ${err.response.status}: ${err.response.statusText || 'Request failed'}`
    return JSON.stringify(err)
  } catch {
    return 'Unknown error.'
  }
}

async function fallbackResponse(prompt) {
  const ideas = [
    'Here’s a concise explanation:',
    'Great question! Consider this:',
    'Breaking it down step-by-step:',
    'Let’s explore this together:'
  ]
  const prefix = ideas[Math.floor(Math.random() * ideas.length)]
  await new Promise((res) => setTimeout(res, 900 + Math.random() * 700))
  return `${prefix}\n\n${generateHelpfulReply(prompt)}`
}

function generateHelpfulReply(prompt) {
  if (/poem|poetry|poet/i.test(prompt)) {
    return [
      'In velvet skies, the starlight weaves,',
      'A tapestry of silver leaves,',
      'Where quiet dreams and comets glide,',
      'Across the breath of midnight’s tide.'
    ].join('\n')
  }
  if (/quantum|qubit|entangle/i.test(prompt)) {
    return 'Quantum computing uses qubits that can be 0 and 1 at once (superposition). By coordinating many qubits (and using entanglement), some problems can be explored in parallel, offering speedups for specific tasks like factoring or search.'
  }
  return `You said: "${prompt}". This is a fallback response. Set VITE_GEMINI_API_KEY to enable real answers.`
}


