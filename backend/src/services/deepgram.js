import axios from 'axios';

const DEEPGRAM_API_KEY = process.env.DEEPGRAM_API_KEY;
const DEEPGRAM_URL = 'https://api.deepgram.com/v1/listen';

/**
 * Convert audio to text using Deepgram
 * @param {Buffer} audioBuffer - Raw audio data
 * @returns {Promise<string>} - Transcribed text
 */
export async function transcribeAudio(audioBuffer) {
  if (!DEEPGRAM_API_KEY) {
    console.warn('[Deepgram] No API key configured. Skipping STT.');
    return null;
  }

  try {
    console.log('[Deepgram] Transcribing audio... Size:', audioBuffer.length, 'bytes');
    
    const response = await axios.post(DEEPGRAM_URL, audioBuffer, {
      headers: {
        'Authorization': `Token ${DEEPGRAM_API_KEY}`,
        'Content-Type': 'application/octet-stream'
      },
      params: {
        model: 'nova-2',
        language: 'de',
        smart_format: true
      },
      timeout: 30000
    });

    const transcript = response.data.results?.channels?.[0]?.alternatives?.[0]?.transcript || '';
    
    if (!transcript) {
      console.warn('[Deepgram] No transcript in response:', response.data);
      return null;
    }

    console.log(`[Deepgram] Success: "${transcript}"`);
    return transcript;
  } catch (error) {
    console.error('[Deepgram] Error:', error.message);
    console.error('[Deepgram] Response data:', error.response?.data);
    console.error('[Deepgram] Status:', error.response?.status);
    return null;
  }
}
