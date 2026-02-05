import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const apiKey = process.env.VOICE_DETECTION_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json(
        { status: "error", message: "API key not configured" },
        { status: 500 }
      );
    }

    // Validate required fields
    if (!body.audioBase64 || !body.language) {
      return NextResponse.json(
        { status: "error", message: "Missing required fields: audioBase64, language" },
        { status: 400 }
      );
    }

    // 60s timeout to avoid hanging requests
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000);

    try {
      const response = await fetch('https://nav9v-madd.hf.space/api/voice-detection', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      const data = await response.json();
      return NextResponse.json(data, { status: response.status });
    } catch (fetchError) {
      clearTimeout(timeout);

      if (fetchError instanceof DOMException && fetchError.name === 'AbortError') {
        return NextResponse.json(
          { status: "error", message: "Request timed out. The API took too long to respond." },
          { status: 504 }
        );
      }
      throw fetchError;
    }
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { status: "error", message: "Failed to process request" },
      { status: 500 }
    );
  }
}
