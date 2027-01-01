import {
  type AssistantEnv,
  handleAssistantChatRequest,
} from '../../../shared/assistant.ts';

interface PagesContext {
  request: Request;
  env: AssistantEnv;
}

export async function onRequest(context: PagesContext): Promise<Response> {
  return handleAssistantChatRequest(context.request, context.env);
}
