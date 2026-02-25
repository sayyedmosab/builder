import React, { useEffect } from 'react';
import { useEditorStore } from './store/editorStore';
import { useAuthStore } from './store/authStore';
import { TopToolbar } from './components/toolbar/TopToolbar';
import { LeftPanel } from './components/panels/LeftPanel';
import { RightPanel } from './components/panels/RightPanel';
import { EditorCanvas } from './components/canvas/EditorCanvas';
import { LivePreview } from './components/canvas/LivePreview';
import { CodeEditorPanel } from './components/panels/CodeEditor';
import { AIPanel } from './components/ai/AIPanel';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { GitHubModal } from './components/modals/GitHubModal';
import { Toaster } from 'react-hot-toast';
import { ErrorBoundary } from 'react-error-boundary';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { Dashboard } from './pages/Dashboard';

const ErrorFallback: React.FC<{ error: unknown; resetErrorBoundary: () => void }> = ({ error, resetErrorBoundary }) => (
  <div className="h-screen w-screen flex items-center justify-center bg-[var(--color-base)] text-white" dir="rtl">
    <div className="text-center p-8 max-w-md">
      <div className="text-red-400 text-5xl mb-6">&#9888;</div>
      <h2 className="text-2xl font-bold mb-3">حدث خطأ</h2>
      <p className="text-[var(--color-text-secondary)] text-base mb-6">{error instanceof Error ? error.message : 'حدث خطأ غير متوقع'}</p>
      <button
        className="bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white px-8 py-3 rounded-xl text-base font-bold transition-colors"
        onClick={resetErrorBoundary}
      >
        حاول مرة أخرى
      </button>
    </div>
  </div>
);

const EditorView: React.FC = () => {
  const { showCodeEditor, showAIPanel, saveProject, previewMode, showGitHubModal } = useEditorStore();

  useKeyboardShortcuts();

  // Auto-save every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      saveProject();
    }, 30000);
    return () => clearInterval(interval);
  }, [saveProject]);

  return (
    <div className="h-screen w-screen flex flex-col bg-[var(--color-base)] text-white overflow-hidden" dir="rtl">
      <Toaster
        position="bottom-left"
        toastOptions={{
          style: {
            background: 'var(--color-surface-3)',
            color: '#fff',
            fontSize: '14px',
            fontFamily: 'Tajawal, sans-serif',
            direction: 'rtl',
          },
        }}
      />

      {/* Top toolbar */}
      <TopToolbar />

      {/* Main content area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Right panel (appears on right in RTL) */}
        <LeftPanel />

        {/* Center: Canvas/Preview + Code Editor */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {previewMode ? <LivePreview /> : <EditorCanvas />}
          {showCodeEditor && <CodeEditorPanel />}
        </div>

        {/* Left panel (appears on left in RTL) */}
        <RightPanel />

        {/* AI Panel */}
        {showAIPanel && <AIPanel />}
      </div>

      {showGitHubModal && <GitHubModal />}
    </div>
  );
};

const App: React.FC = () => {
  const { currentView } = useAuthStore();

  return (
    <ErrorBoundary FallbackComponent={ErrorFallback} onReset={() => window.location.reload()}>
      {currentView === 'landing' && <LandingPage />}
      {currentView === 'login' && <AuthPage mode="login" />}
      {currentView === 'signup' && <AuthPage mode="signup" />}
      {currentView === 'dashboard' && <Dashboard />}
      {currentView === 'editor' && <EditorView />}
    </ErrorBoundary>
  );
};

export default App;
