import {
  type AssistantEnv,
  handleHealthRequest,
  methodNotAllowed,
} from '../../shared/assistant.ts';

interface PagesContext {
  request: Request;
  env: AssistantEnv;
}

export async function onRequest(context: PagesContext): Promise<Response> {
  if (context.request.method !== 'GET' && context.request.method !== 'HEAD') {
    return methodNotAllowed('GET');
  }
  return handleHealthRequest(context.env);
}
