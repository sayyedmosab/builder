import type { OAuthTokens } from '../types/editor';

// Claude Code OAuth 2.0 + PKCE configuration
const OAUTH_CONFIG = {
  clientId: '9d1c250a-e61b-44d9-88ed-5944d1962f5e',
  authorizeUrl: 'https://claude.ai/oauth/authorize',
  tokenUrl: 'https://console.anthropic.com/v1/oauth/token',
  redirectUri: 'https://console.anthropic.com/oauth/code/callback',
  scopes: 'user:inference user:profile',
};

const STORAGE_KEY = 'reactforge-oauth-pkce';
const TOKENS_KEY = 'reactforge-oauth-tokens';

interface PKCEState {
  codeVerifier: string;
  state: string;
}

// Generate a cryptographically random string
function generateRandomString(length: number): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
  const values = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(values, (v) => chars[v % chars.length]).join('');
}

// SHA-256 hash and base64url encode for PKCE
async function sha256Base64url(plain: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(plain);
  const hash = await crypto.subtle.digest('SHA-256', data);
  const base64 = btoa(String.fromCharCode(...new Uint8Array(hash)));
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// Generate PKCE code verifier and challenge
async function generatePKCE(): Promise<{ codeVerifier: string; codeChallenge: string }> {
  const codeVerifier = generateRandomString(64);
  const codeChallenge = await sha256Base64url(codeVerifier);
  return { codeVerifier, codeChallenge };
}

/**
 * Start the OAuth flow: generate PKCE, build auth URL, open in new window.
 * Returns the URL the user needs to visit.
 */
export async function startOAuthFlow(): Promise<string> {
  const { codeVerifier, codeChallenge } = await generatePKCE();
  const state = generateRandomString(32);

  // Store PKCE state for later token exchange
  const pkceState: PKCEState = { codeVerifier, state };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(pkceState));

  const params = new URLSearchParams({
    client_id: OAUTH_CONFIG.clientId,
    redirect_uri: OAUTH_CONFIG.redirectUri,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
    state,
    scope: OAUTH_CONFIG.scopes,
    response_type: 'code',
  });

  const authUrl = `${OAUTH_CONFIG.authorizeUrl}?${params.toString()}`;

  // Open in new window
  window.open(authUrl, '_blank', 'noopener,noreferrer');

  return authUrl;
}

/**
 * Exchange the authorization code for tokens.
 * The code from Anthropic's callback is in the format: code#state
 */
export async function exchangeCodeForTokens(rawCode: string): Promise<OAuthTokens> {
  // Parse code#state format
  const parts = rawCode.includes('#') ? rawCode.split('#') : [rawCode];
  const code = parts[0];
  const returnedState = parts[1] || '';

  // Retrieve stored PKCE state
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    throw new Error('OAuth session not found. Please start the login flow again.');
  }

  const pkceState: PKCEState = JSON.parse(stored);

  // Validate state if present
  if (returnedState && returnedState !== pkceState.state) {
    throw new Error('Invalid OAuth state. Possible CSRF attack. Please try again.');
  }

  const response = await fetch(OAUTH_CONFIG.tokenUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      code,
      state: pkceState.state,
      grant_type: 'authorization_code',
      client_id: OAUTH_CONFIG.clientId,
      redirect_uri: OAUTH_CONFIG.redirectUri,
      code_verifier: pkceState.codeVerifier,
    }).toString(),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Token exchange failed: ${response.status} - ${err}`);
  }

  const data = await response.json();

  // Clean up PKCE state
  localStorage.removeItem(STORAGE_KEY);

  const tokens: OAuthTokens = {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: Date.now() + (data.expires_in || 28800) * 1000, // default 8 hours
  };

  // Persist tokens
  saveTokens(tokens);

  return tokens;
}

/**
 * Refresh the access token using the refresh token.
 */
export async function refreshAccessToken(refreshToken: string): Promise<OAuthTokens> {
  const response = await fetch(OAUTH_CONFIG.tokenUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
      client_id: OAUTH_CONFIG.clientId,
    }).toString(),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Token refresh failed: ${response.status} - ${err}`);
  }

  const data = await response.json();

  const tokens: OAuthTokens = {
    accessToken: data.access_token,
    refreshToken: data.refresh_token || refreshToken,
    expiresAt: Date.now() + (data.expires_in || 28800) * 1000,
  };

  saveTokens(tokens);
  return tokens;
}

/**
 * Check if the current access token is expired or will expire within 5 minutes.
 */
export function isTokenExpired(tokens: OAuthTokens): boolean {
  return Date.now() >= tokens.expiresAt - 5 * 60 * 1000;
}

/**
 * Get a valid access token, refreshing if necessary.
 */
export async function getValidAccessToken(tokens: OAuthTokens): Promise<OAuthTokens> {
  if (!isTokenExpired(tokens)) {
    return tokens;
  }

  if (!tokens.refreshToken) {
    throw new Error('Token expired and no refresh token available. Please log in again.');
  }

  return refreshAccessToken(tokens.refreshToken);
}

/**
 * Set a manually-provided OAuth token (from `claude setup-token`).
 */
export function createTokenFromPaste(token: string): OAuthTokens {
  return {
    accessToken: token.trim(),
    refreshToken: '',
    // Manual tokens don't have a known expiry, set to 24 hours as safety
    expiresAt: Date.now() + 24 * 60 * 60 * 1000,
  };
}

/**
 * Persist tokens to localStorage.
 */
export function saveTokens(tokens: OAuthTokens): void {
  localStorage.setItem(TOKENS_KEY, JSON.stringify(tokens));
}

/**
 * Load tokens from localStorage.
 */
export function loadTokens(): OAuthTokens | null {
  const stored = localStorage.getItem(TOKENS_KEY);
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
}

/**
 * Clear stored tokens (logout).
 */
export function clearTokens(): void {
  localStorage.removeItem(TOKENS_KEY);
  localStorage.removeItem(STORAGE_KEY);
}
