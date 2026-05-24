const API_URL = 'https://finwise-backend-production.up.railway.app/chat';

export async function sendToPythonAPI(message: string): Promise<string> {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => 'Unknown error');
      throw new Error(`API error ${response.status}: ${errorText}`);
    }

    const data = await response.json();
    return data.reply ?? data.response ?? data.message ?? 'No response from server';
  } catch (error) {
    if (error instanceof TypeError && error.message.includes('fetch')) {
      return 'Unable to connect to the server. Please try again later.';
    }
    throw error;
  }
}
