import React, { useState, useRef, useEffect } from 'react';
import { useEditorStore } from '../../store/editorStore';
import { useTranslation } from '../../i18n';
import { sendAIMessage, parseAIComponents, isAIConfigured } from '../../utils/aiService';
import { generateReactCode } from '../../utils/codeGenerator';
import {
  startOAuthFlow,
  exchangeCodeForTokens,
  createTokenFromPaste,
  clearTokens,
  loadTokens,
  isTokenExpired,
} from '../../utils/oauthService';
import type { EditorComponent, OAuthTokens } from '../../types/editor';
import {
  FiSend, FiSettings, FiTrash2, FiX, FiZap,
  FiPlus, FiLogOut, FiCheck, FiKey, FiShield,
} from 'react-icons/fi';
import { LuSparkles } from 'react-icons/lu';

export const AIPanel: React.FC = () => {
  const t = useTranslation();
  const {
    toggleAIPanel, llmConfig, setLLMConfig,
    aiMessages, addAIMessage, setAILoading, aiLoading,
    clearAIMessages, getCurrentPage, addComponent,
  } = useEditorStore();

  const [input, setInput] = useState('');
  const [showConfig, setShowConfig] = useState(() => !isAIConfigured(llmConfig));
  const [oauthCode, setOauthCode] = useState('');
  const [oauthToken, setOauthToken] = useState('');
  const [oauthLoading, setOauthLoading] = useState(false);
  const [oauthError, setOauthError] = useState('');
  const [showCodeInput, setShowCodeInput] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isConfigured = isAIConfigured(llmConfig);
  const isOAuthMethod = llmConfig.authMethod === 'oauth' || llmConfig.authMethod === 'oauthToken';
  const isAnthropicOAuth = llmConfig.provider === 'anthropic' && isOAuthMethod;

  // Load saved OAuth tokens on mount
  useEffect(() => {
    if (llmConfig.provider === 'anthropic' && isOAuthMethod && !llmConfig.oauthTokens) {
      const saved = loadTokens();
      if (saved) {
        setLLMConfig({ oauthTokens: saved });
      }
    }
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [aiMessages]);

  const handleOAuthLogin = async () => {
    setOauthError('');
    setOauthLoading(true);
    try {
      await startOAuthFlow();
      setShowCodeInput(true);
    } catch (err: any) {
      setOauthError(err.message);
    } finally {
      setOauthLoading(false);
    }
  };

  const handleExchangeCode = async () => {
    if (!oauthCode.trim()) return;
    setOauthError('');
    setOauthLoading(true);
    try {
      const tokens = await exchangeCodeForTokens(oauthCode.trim());
      setLLMConfig({
        authMethod: 'oauth',
        oauthTokens: tokens,
      });
      setOauthCode('');
      setShowCodeInput(false);
      setShowConfig(false);
    } catch (err: any) {
      setOauthError(err.message);
    } finally {
      setOauthLoading(false);
    }
  };

  const handlePasteToken = () => {
    if (!oauthToken.trim()) return;
    const tokens = createTokenFromPaste(oauthToken.trim());
    setLLMConfig({
      authMethod: 'oauthToken',
      oauthTokens: tokens,
    });
    setOauthToken('');
    setShowCodeInput(false);
    setShowConfig(false);
  };

  const handleOAuthLogout = () => {
    clearTokens();
    setLLMConfig({ oauthTokens: undefined });
    setShowCodeInput(false);
    setShowCodeInput(false);
  };

  const handleTokensRefreshed = (tokens: OAuthTokens) => {
    setLLMConfig({ oauthTokens: tokens });
  };

  const handleSend = async () => {
    if (!input.trim() || aiLoading) return;

    const userMessage = input.trim();
    setInput('');

    addAIMessage({ role: 'user', content: userMessage, timestamp: Date.now() });
    setAILoading(true);

    try {
      const page = getCurrentPage();
      const contextCode = generateReactCode(page);
      const context = `Page: ${page.name}\nComponents: ${page.components.length}\n\nCurrent code:\n${contextCode}`;

      const messages = [
        ...aiMessages.map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
        { role: 'user' as const, content: userMessage },
      ];

      const response = await sendAIMessage(llmConfig, messages, context, handleTokensRefreshed);

      addAIMessage({ role: 'assistant', content: response, timestamp: Date.now() });
    } catch (error: any) {
      addAIMessage({
        role: 'assistant',
        content: `خطأ: ${error.message}`,
        timestamp: Date.now(),
      });
    } finally {
      setAILoading(false);
    }
  };

  const handleApplyComponents = (content: string) => {
    const components = parseAIComponents(content);
    if (components) {
      const { updateComponentProps, updateComponentStyles, pushHistory } = useEditorStore.getState();
      components.forEach((comp) => {
        const added = addComponent(comp.type, null);
        if (comp.props && Object.keys(comp.props).length > 0) {
          updateComponentProps(added.id, comp.props);
        }
        if (comp.styles && Object.keys(comp.styles).length > 0) {
          updateComponentStyles(added.id, comp.styles);
        }
        if (comp.children && comp.children.length > 0) {
          applyChildComponents(comp.children, added.id);
        }
      });
      pushHistory('Applied AI-generated components');
    }
  };

  const applyChildComponents = (children: EditorComponent[], parentId: string) => {
    const { updateComponentProps, updateComponentStyles } = useEditorStore.getState();
    children.forEach((child) => {
      const added = addComponent(child.type, parentId);
      if (child.props && Object.keys(child.props).length > 0) {
        updateComponentProps(added.id, child.props);
      }
      if (child.styles && Object.keys(child.styles).length > 0) {
        updateComponentStyles(added.id, child.styles);
      }
      if (child.children && child.children.length > 0) {
        applyChildComponents(child.children, added.id);
      }
    });
  };

  const quickActions = [
    { label: t.ai.generateLanding, prompt: 'Generate a modern landing page with a hero section, features grid, and a CTA section. Use modern design with clean typography.' },
    { label: t.ai.createForm, prompt: 'Create a styled contact form with name, email, subject, and message fields. Include a submit button with modern styling.' },
    { label: t.ai.designPricing, prompt: 'Generate a pricing section with 3 tiers (Basic, Pro, Enterprise) using cards with features lists and CTA buttons.' },
    { label: t.ai.buildNavbar, prompt: 'Create a modern navigation bar with a logo/brand name on the left and navigation links on the right.' },
    { label: t.ai.improveDesign, prompt: 'Look at my current page components and suggest design improvements. What could be done better?' },
    { label: t.ai.makeResponsive, prompt: 'Review my current layout and suggest CSS changes to make it more responsive and mobile-friendly.' },
  ];

  // Compute OAuth status
  const oauthConnected = isAnthropicOAuth && !!llmConfig.oauthTokens?.accessToken;
  const oauthExpired = oauthConnected && llmConfig.oauthTokens ? isTokenExpired(llmConfig.oauthTokens) : false;
  const hasRefreshToken = oauthConnected && !!llmConfig.oauthTokens?.refreshToken;

  return (
    <div className="w-96 bg-[var(--color-surface-1)] border-r border-[var(--color-border-default)] flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--color-border-default)]">
        <div className="flex items-center gap-2">
          <LuSparkles className="text-purple-400" size={18} />
          <span className="text-base font-bold text-white">{t.ai.title}</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            className={`p-1.5 rounded-lg transition-colors ${showConfig ? 'text-purple-400 bg-purple-500/20' : 'text-[var(--color-text-secondary)] hover:text-white'}`}
            onClick={() => setShowConfig(!showConfig)}
            title={t.ai.settings}
          >
            <FiSettings size={16} />
          </button>
          <button
            className="p-1.5 text-[var(--color-text-secondary)] hover:text-white rounded-lg"
            onClick={clearAIMessages}
            title={t.ai.clearChat}
          >
            <FiTrash2 size={16} />
          </button>
          <button
            className="p-1.5 text-[var(--color-text-secondary)] hover:text-white rounded-lg"
            onClick={toggleAIPanel}
          >
            <FiX size={16} />
          </button>
        </div>
      </div>

      {/* Config panel */}
      {showConfig && (
        <div className="p-4 border-b border-[var(--color-border-default)] space-y-3 bg-[var(--color-surface-1)]">
          {/* Provider selector */}
          <div>
            <label className="text-sm text-[var(--color-text-secondary)] block mb-1.5">{t.ai.provider}</label>
            <select
              className="w-full bg-[var(--color-surface-3)] text-white text-sm px-3 py-2.5 rounded-lg border border-[var(--color-border-strong)] focus:border-purple-500 outline-none"
              value={llmConfig.provider}
              onChange={(e) => setLLMConfig({ provider: e.target.value as any })}
            >
              <option value="anthropic">Anthropic (Claude)</option>
              <option value="openai">OpenAI (GPT)</option>
              <option value="custom">{t.ai.customProvider}</option>
            </select>
          </div>

          {/* Auth method selector - only for Anthropic */}
          {llmConfig.provider === 'anthropic' && (
            <div>
              <label className="text-sm text-[var(--color-text-secondary)] block mb-1.5">{t.ai.authMethod}</label>
              <select
                className="w-full bg-[var(--color-surface-3)] text-white text-sm px-3 py-2.5 rounded-lg border border-[var(--color-border-strong)] focus:border-purple-500 outline-none"
                value={llmConfig.authMethod}
                onChange={(e) => setLLMConfig({ authMethod: e.target.value as any })}
              >
                <option value="apiKey">{t.ai.apiKeyMethod}</option>
                <option value="oauth">{t.ai.oauthLogin}</option>
                <option value="oauthToken">{t.ai.oauthPasteToken}</option>
              </select>
              {(llmConfig.authMethod === 'oauth' || llmConfig.authMethod === 'oauthToken') && (
                <p className="text-xs text-yellow-400/80 leading-relaxed mt-1">
                  ⚠ OAuth tokens are restricted to first-party Anthropic apps. Use API Key for reliable access.
                </p>
              )}
            </div>
          )}

          {/* OAuth Flow - Login with Claude */}
          {llmConfig.provider === 'anthropic' && llmConfig.authMethod === 'oauth' && (
            <div className="space-y-3">
              {oauthConnected ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-green-400 text-sm">
                    <FiCheck size={16} />
                    <span>{t.ai.oauthConnected}</span>
                    {oauthExpired && !hasRefreshToken && (
                      <span className="text-yellow-400 text-xs">({t.ai.oauthExpired})</span>
                    )}
                  </div>
                  <button
                    className="w-full bg-red-600/20 text-red-400 text-sm py-2 rounded-lg hover:bg-red-600/30 border border-red-600/30 flex items-center justify-center gap-2"
                    onClick={handleOAuthLogout}
                  >
                    <FiLogOut size={14} />
                    {t.ai.oauthLogout}
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <button
                    className="w-full bg-gradient-to-r from-orange-500 to-amber-600 text-white text-sm py-3 rounded-lg hover:from-orange-600 hover:to-amber-700 font-bold flex items-center justify-center gap-2 disabled:opacity-50"
                    onClick={handleOAuthLogin}
                    disabled={oauthLoading}
                  >
                    <FiShield size={16} />
                    {oauthLoading ? t.common.loading : t.ai.oauthLoginButton}
                  </button>

                  {showCodeInput && (
                    <div className="space-y-2 bg-[var(--color-surface-3)] p-3 rounded-lg">
                      <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">{t.ai.oauthCodeInstructions}</p>
                      <input
                        type="text"
                        className="w-full bg-[var(--color-surface-1)] text-white text-sm px-3 py-2.5 rounded-lg border border-[var(--color-border-strong)] focus:border-purple-500 outline-none font-mono"
                        value={oauthCode}
                        onChange={(e) => setOauthCode(e.target.value)}
                        placeholder={t.ai.oauthCodePlaceholder}
                        dir="ltr"
                      />
                      <button
                        className="w-full bg-purple-600 text-white text-sm py-2 rounded-lg hover:bg-purple-700 font-bold disabled:opacity-50"
                        onClick={handleExchangeCode}
                        disabled={!oauthCode.trim() || oauthLoading}
                      >
                        {oauthLoading ? t.common.loading : t.ai.oauthExchangeCode}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {oauthError && (
                <p className="text-red-400 text-xs">{oauthError}</p>
              )}
            </div>
          )}

          {/* OAuth Token Paste - from `claude setup-token` */}
          {llmConfig.provider === 'anthropic' && llmConfig.authMethod === 'oauthToken' && (
            <div className="space-y-3">
              {oauthConnected ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-green-400 text-sm">
                    <FiCheck size={16} />
                    <span>{t.ai.oauthConnected}</span>
                  </div>
                  <button
                    className="w-full bg-red-600/20 text-red-400 text-sm py-2 rounded-lg hover:bg-red-600/30 border border-red-600/30 flex items-center justify-center gap-2"
                    onClick={handleOAuthLogout}
                  >
                    <FiLogOut size={14} />
                    {t.ai.oauthLogout}
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="bg-[var(--color-surface-3)] p-3 rounded-lg space-y-2">
                    <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">{t.ai.oauthTokenInstructions}</p>
                    <code className="block text-xs text-amber-400 bg-[var(--color-surface-1)] p-2 rounded font-mono" dir="ltr">
                      claude setup-token
                    </code>
                    <input
                      type="password"
                      className="w-full bg-[var(--color-surface-1)] text-white text-sm px-3 py-2.5 rounded-lg border border-[var(--color-border-strong)] focus:border-purple-500 outline-none font-mono"
                      value={oauthToken}
                      onChange={(e) => setOauthToken(e.target.value)}
                      placeholder="sk-ant-oat01-..."
                      dir="ltr"
                    />
                    <button
                      className="w-full bg-amber-600 text-white text-sm py-2 rounded-lg hover:bg-amber-700 font-bold flex items-center justify-center gap-2"
                      onClick={handlePasteToken}
                      disabled={!oauthToken.trim()}
                    >
                      <FiKey size={14} />
                      {t.ai.oauthSaveToken}
                    </button>
                  </div>
                </div>
              )}

              {oauthError && (
                <p className="text-red-400 text-xs">{oauthError}</p>
              )}
            </div>
          )}

          {/* API Key input - for non-OAuth methods or non-Anthropic providers */}
          {(llmConfig.provider !== 'anthropic' || llmConfig.authMethod === 'apiKey') && (
            <div>
              <label className="text-sm text-[var(--color-text-secondary)] block mb-1.5">{t.ai.apiKey}</label>
              <input
                type="password"
                className="w-full bg-[var(--color-surface-3)] text-white text-sm px-3 py-2.5 rounded-lg border border-[var(--color-border-strong)] focus:border-purple-500 outline-none"
                value={llmConfig.apiKey}
                onChange={(e) => setLLMConfig({ apiKey: e.target.value })}
                placeholder="sk-..."
                dir="ltr"
              />
            </div>
          )}

          {/* Model */}
          <div>
            <label className="text-sm text-[var(--color-text-secondary)] block mb-1.5">{t.ai.model}</label>
            <input
              className="w-full bg-[var(--color-surface-3)] text-white text-sm px-3 py-2.5 rounded-lg border border-[var(--color-border-strong)] focus:border-purple-500 outline-none"
              value={llmConfig.model}
              onChange={(e) => setLLMConfig({ model: e.target.value })}
              placeholder={llmConfig.provider === 'anthropic' ? 'claude-sonnet-4-20250514' : 'gpt-4o'}
              dir="ltr"
            />
          </div>

          {/* Custom base URL */}
          {llmConfig.provider === 'custom' && (
            <div>
              <label className="text-sm text-[var(--color-text-secondary)] block mb-1.5">{t.ai.baseUrl}</label>
              <input
                className="w-full bg-[var(--color-surface-3)] text-white text-sm px-3 py-2.5 rounded-lg border border-[var(--color-border-strong)] focus:border-purple-500 outline-none"
                value={llmConfig.baseUrl || ''}
                onChange={(e) => setLLMConfig({ baseUrl: e.target.value })}
                placeholder="https://api.example.com/v1/chat"
                dir="ltr"
              />
            </div>
          )}

          <button
            className="w-full bg-purple-600 text-white text-sm py-2.5 rounded-lg hover:bg-purple-700 font-bold"
            onClick={() => setShowConfig(false)}
          >
            {t.ai.saveConfig}
          </button>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {aiMessages.length === 0 && !showConfig && (
          <div className="space-y-4">
            <div className="text-center text-[var(--color-text-tertiary)] text-sm py-2">
              <FiZap className="inline-block mb-1" size={18} />
              <p className="mt-2 leading-relaxed">{t.ai.aiHelp}</p>
            </div>

            <div className="space-y-2">
              <span className="text-sm text-[var(--color-text-tertiary)] font-semibold">{t.ai.quickActions}</span>
              {quickActions.map((action, i) => (
                <button
                  key={i}
                  className="w-full text-right text-sm text-gray-300 bg-[var(--color-surface-3)] hover:bg-[var(--color-border-strong)] p-3 rounded-xl transition-colors"
                  onClick={() => setInput(action.prompt)}
                >
                  {action.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {aiMessages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}>
            <div
              className={`max-w-[90%] rounded-xl px-4 py-3 text-sm ${
                msg.role === 'user'
                  ? 'bg-purple-600 text-white'
                  : 'bg-[var(--color-surface-3)] text-gray-200'
              }`}
            >
              <div className="whitespace-pre-wrap break-words leading-relaxed">{msg.content}</div>
              {msg.role === 'assistant' && msg.content.includes('```json') && (
                <button
                  className="mt-3 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-1.5"
                  onClick={() => handleApplyComponents(msg.content)}
                >
                  <FiPlus size={14} />
                  {t.ai.applyComponents}
                </button>
              )}
            </div>
          </div>
        ))}

        {aiLoading && (
          <div className="flex justify-end">
            <div className="bg-[var(--color-surface-3)] text-[var(--color-text-secondary)] rounded-xl px-4 py-3 text-sm">
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <span>{t.ai.thinking}</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-[var(--color-border-default)]">
        <div className="flex gap-2">
          <textarea
            className="flex-1 bg-[var(--color-surface-3)] text-white text-sm px-4 py-3 rounded-xl outline-none border border-transparent focus:border-purple-500 resize-none min-h-[44px] max-h-[120px]"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={isConfigured ? t.ai.askPlaceholder : t.ai.configFirst}
            disabled={!isConfigured || aiLoading}
            rows={1}
          />
          <button
            className={`px-4 rounded-xl transition-colors ${
              !input.trim() || aiLoading || !isConfigured
                ? 'bg-[var(--color-surface-3)] text-[var(--color-text-tertiary)] cursor-not-allowed'
                : 'bg-purple-600 text-white hover:bg-purple-700'
            }`}
            onClick={handleSend}
            disabled={!input.trim() || aiLoading || !isConfigured}
          >
            <FiSend size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
