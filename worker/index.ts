import {
  type AssistantEnv,
  handleAssistantChatRequest,
  handleHealthRequest,
  jsonResponse,
  methodNotAllowed,
} from '../shared/assistant.ts';

interface StaticAssetsBinding {
  fetch(request: Request | string): Promise<Response>;
}

interface WorkerEnv extends AssistantEnv {
  ASSETS: StaticAssetsBinding;
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/+$/, '') || '/';

    if (pathname === '/api/health') {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return methodNotAllowed('GET');
      }
      return handleHealthRequest(env);
    }

    if (pathname === '/api/assistant/chat') {
      return handleAssistantChatRequest(request, env);
    }

    if (pathname.startsWith('/api/')) {
      return jsonResponse({ error: 'API route not found.' }, 404);
    }

    return env.ASSETS.fetch(request);
  },
};
