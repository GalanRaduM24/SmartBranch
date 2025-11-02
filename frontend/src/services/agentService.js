// Agent Service - Single-agent architecture using AWS Bedrock Claude
const API_BASE_URL = 'http://localhost:3001';

/**
 * Main function to process user input through Claude
 * Single-agent architecture - Claude handles both understanding and analysis
 */
export async function processUserInput(userMessage, selectedZone = null) {
  try {
    console.log('📤 Sending message to Claude:', userMessage);
    
    const response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: userMessage,
        selectedZone: selectedZone,
        conversationHistory: [] // Can be expanded to track chat history
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Backend error: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    console.log('📥 Received response from Claude:', data);
    console.log('📊 Chart data present?:', !!data.chartData);
    console.log('📍 Coordinates present?:', !!data.coordinates);
    console.log('📍 Coordinates data:', data.coordinates);

    return {
      response: data.response || 'Analysis completed',
      metrics: data.metrics || {},
      recommendations: data.recommendations || [],
      reasoning: data.reasoning || '',
      chartData: data.chartData || null,
      coordinates: data.coordinates || null
    };
  } catch (error) {
    console.error('❌ Agent service error:', error);
    
    // Return friendly error message
    return {
      response: `Sorry, I couldn't process your request: ${error.message}. Please make sure the backend server is running.`,
      metrics: {},
      recommendations: [],
      reasoning: '',
      coordinates: null
    };
  }
}

export default { processUserInput };

