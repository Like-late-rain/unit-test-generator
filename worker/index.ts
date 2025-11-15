import { RuntimeContext } from '@mastra/core/runtime-context'
import { unitTestTool } from '../mastra/tools/unit-test-tool'

const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: corsHeaders(),
      })
    }

    const url = new URL(request.url)
    if (request.method === 'POST' && url.pathname === '/api/unit-tests/generate') {
      return handleGenerateRequest(request)
    }

    if (request.method === 'GET' && url.pathname === '/health') {
      return new Response('ok', {
        status: 200,
        headers: corsHeaders({ 'content-type': 'text/plain; charset=utf-8' }),
      })
    }

    return new Response('Not Found', {
      status: 404,
      headers: corsHeaders(),
    })
  },
}

type GeneratePayload = {
  language: 'js' | 'ts' | 'py'
  snippet: string
}

async function handleGenerateRequest(request: Request): Promise<Response> {
  let payload: GeneratePayload

  try {
    payload = (await request.json()) as GeneratePayload
  } catch {
    return jsonResponse({ error: '请求必须是合法的 JSON' }, 400)
  }

  if (!payload || !['js', 'ts', 'py'].includes(payload.language) || !payload.snippet?.trim()) {
    return jsonResponse(
      { error: '必须提供语言（js/ts/py）和要测试的代码片段' },
      400,
    )
  }

  try {
    const result = await unitTestTool.execute({
      context: {
        context: {
          language: payload.language,
          snippet: payload.snippet,
        },
      },
      runtimeContext: new RuntimeContext(),
    })

    const template = (result as { template?: string }).template ?? ''
    return jsonResponse({ template })
  } catch (error) {
    console.error('[worker] unit test tool failed', error)
    return jsonResponse({ error: '生成单元测试失败' }, 500)
  }
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: corsHeaders(JSON_HEADERS),
  })
}

function corsHeaders(extra: Record<string, string> = {}): Record<string, string> {
  return {
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET,POST,OPTIONS',
    'access-control-allow-headers': 'Content-Type,Authorization',
    ...extra,
  }
}
