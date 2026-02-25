import type { LLMConfig, EditorComponent, ComponentType } from '../types/editor';
import { componentDefinitions, createComponent } from './componentDefaults';
import { getValidAccessToken } from './oauthService';

const SYSTEM_PROMPT = `You are an expert React web designer and developer AI assistant integrated into a visual editor called ReactForge. You help users build beautiful, responsive web pages.

You can help with:
1. Generating component structures from descriptions
2. Suggesting design improvements
3. Writing CSS styles
4. Creating page layouts
5. Generating content
6. Debugging layout issues
7. Providing best practices advice

When asked to generate components, respond with a JSON array of component specifications in this format:
\`\`\`json
[
  {
    "type": "container|text|heading|paragraph|button|image|link|input|flex|grid|card|hero|navbar|footer|form|divider|spacer|badge|code|list",
    "props": { "content": "text", ... },
    "styles": { "fontSize": "16px", ... },
    "children": [ ... nested components ... ]
  }
]
\`\`\`

Available component types: ${Object.keys(componentDefinitions).join(', ')}

When not generating components, provide helpful advice as plain text. Always aim for modern, clean, accessible designs.`;

interface AnthropicMessage {
  role: 'user' | 'assistant';
  content: string;
}

// Helper to check if config has valid credentials
export function isAIConfigured(config: LLMConfig): boolean {
  if (config.authMethod === 'oauth' || config.authMethod === 'oauthToken') {
    return !!config.oauthTokens?.accessToken;
  }
  return !!config.apiKey;
}

export async function sendAIMessage(
  config: LLMConfig,
  messages: AnthropicMessage[],
  currentContext?: string,
  onTokensRefreshed?: (tokens: import('../types/editor').OAuthTokens) => void
): Promise<string> {
  const useOAuth = config.provider === 'anthropic' &&
    (config.authMethod === 'oauth' || config.authMethod === 'oauthToken');

  if (!useOAuth && !config.apiKey) {
    throw new Error('API key is not configured. Please set your API key in the AI settings.');
  }

  if (useOAuth && !config.oauthTokens?.accessToken) {
    throw new Error('Not logged in. Please log in with your Claude account.');
  }

  const systemWithContext = currentContext
    ? `${SYSTEM_PROMPT}\n\nCurrent page context:\n${currentContext}`
    : SYSTEM_PROMPT;

  if (config.provider === 'anthropic') {
    // Build headers based on auth method
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'anthropic-version': '2023-06-01',
    };

    if (useOAuth && config.oauthTokens) {
      // Refresh token if needed
      const validTokens = await getValidAccessToken(config.oauthTokens);
      if (validTokens !== config.oauthTokens && onTokensRefreshed) {
        onTokensRefreshed(validTokens);
      }
      headers['Authorization'] = `Bearer ${validTokens.accessToken}`;
    } else {
      headers['x-api-key'] = config.apiKey;
      headers['anthropic-dangerous-direct-browser-access'] = 'true';
    }

    const response = await fetch(config.baseUrl || 'https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: config.model || 'claude-sonnet-4-20250514',
        max_tokens: 4096,
        system: systemWithContext,
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Anthropic API error: ${response.status} - ${err}`);
    }

    const data = await response.json();
    return data.content[0]?.text || 'No response generated.';
  }

  if (config.provider === 'openai') {
    const response = await fetch(config.baseUrl || 'https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model || 'gpt-4o',
        messages: [
          { role: 'system', content: systemWithContext },
          ...messages,
        ],
        max_tokens: 4096,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`OpenAI API error: ${response.status} - ${err}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || 'No response generated.';
  }

  // Custom provider
  if (config.baseUrl) {
    const response = await fetch(config.baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          { role: 'system', content: systemWithContext },
          ...messages,
        ],
        max_tokens: 4096,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`API error: ${response.status} - ${err}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || data.content?.[0]?.text || 'No response.';
  }

  throw new Error('Invalid LLM configuration.');
}

export function parseAIComponents(response: string): EditorComponent[] | null {
  const jsonMatch = response.match(/```json\s*([\s\S]*?)```/);
  const jsonStr = jsonMatch ? jsonMatch[1] : null;

  if (!jsonStr) return null;

  try {
    const parsed = JSON.parse(jsonStr.trim());
    const arr = Array.isArray(parsed) ? parsed : [parsed];
    return arr.map((spec: Record<string, unknown>) => convertSpecToComponent(spec));
  } catch {
    return null;
  }
}

function convertSpecToComponent(
  spec: Record<string, unknown>,
  parentId: string | null = null
): EditorComponent {
  const type = (spec.type as ComponentType) || 'container';
  const validTypes = Object.keys(componentDefinitions);
  const safeType = validTypes.includes(type) ? type : 'container';

  const comp = createComponent(
    safeType as ComponentType,
    (spec.props as Record<string, unknown>) || {},
    (spec.styles as Record<string, string>) || {},
    parentId
  );

  if (Array.isArray(spec.children)) {
    comp.children = spec.children.map((child: Record<string, unknown>) =>
      convertSpecToComponent(child, comp.id)
    );
  }

  return comp;
}
