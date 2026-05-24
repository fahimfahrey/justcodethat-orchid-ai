import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const accountId = process.env.NEXT_PUBLIC_CLOUDFLARE_ACCOUNT_ID?.trim();
    const token = process.env.CLOUDFLARE_API_TOKEN?.trim();

    if (!accountId) {
      console.error('[v0] Missing NEXT_PUBLIC_CLOUDFLARE_ACCOUNT_ID');
      return NextResponse.json(
        {
          success: false,
          error: 'API configuration missing: NEXT_PUBLIC_CLOUDFLARE_ACCOUNT_ID not set.',
        },
        { status: 500 }
      );
    }

    if (!token) {
      console.error('[v0] Missing CLOUDFLARE_API_TOKEN');
      return NextResponse.json(
        {
          success: false,
          error: 'API configuration missing: CLOUDFLARE_API_TOKEN not set.',
        },
        { status: 500 }
      );
    }

    const body = await request.json();
    const {
      messages,
      model = '@cf/meta/llama-3-8b-instruct',
      stream = false,
      max_tokens = 2048,
    } = body;

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { success: false, error: 'Invalid request: messages required' },
        { status: 400 }
      );
    }

    const apiUrl = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`;

    console.log('[v0] Calling Cloudflare API:', {
      url: apiUrl,
      tokenPresent: !!token,
      accountId,
      messagesCount: messages.length,
      stream,
    });

    const requestBody = JSON.stringify({ messages, stream: !!stream, max_tokens });

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: requestBody,
    });

    console.log('[v0] Cloudflare API response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[v0] Cloudflare API error details:', {
        status: response.status,
        statusText: response.statusText,
        errorLength: errorText.length,
        errorPreview: errorText.substring(0, 200),
      });

      let errorMessage = `Cloudflare API error: ${response.status} ${response.statusText}`;
      try {
        const errorJson = JSON.parse(errorText);
        console.error('[v0] Parsed error JSON:', errorJson);

        if (errorJson.errors && Array.isArray(errorJson.errors)) {
          errorMessage = errorJson.errors.map((e: any) => e.message || JSON.stringify(e)).join('; ');
        } else if (errorJson.error) {
          errorMessage = errorJson.error;
        } else if (errorJson.message) {
          errorMessage = errorJson.message;
        }
      } catch (parseErr) {
        console.error('[v0] Could not parse error as JSON:', parseErr);
        errorMessage = errorText.substring(0, 500);
      }

      return NextResponse.json(
        {
          success: false,
          error: errorMessage,
          debug: {
            status: response.status,
            statusText: response.statusText,
          },
        },
        { status: response.status }
      );
    }

    if (stream && response.body) {
      return new Response(response.body, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache, no-transform',
          Connection: 'keep-alive',
        },
      });
    }

    const data = await response.json();
    console.log('[v0] Cloudflare API success');
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('[v0] API route error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
      },
      { status: 500 }
    );
  }
}
