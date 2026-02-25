import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { useEditorStore } from '../../store/editorStore';
import { useTranslation } from '../../i18n';
import { generateReactCode, generateHTML, generateProjectExport } from '../../utils/codeGenerator';
import { canParseAsPageComponent } from '../../utils/jsxParser';
import { generateFullReactProject } from '../../utils/reactProjectGenerator';
import { pageToFilePath } from '../../types/projectFiles';
import {
  FiX, FiCopy, FiDownload, FiCheck, FiCode,
  FiFileText, FiGlobe, FiFile, FiRefreshCw, FiAlertCircle,
} from 'react-icons/fi';

type ViewMode = 'files' | 'legacy';
type LegacyTab = 'html' | 'all-pages';

interface FileTab {
  path: string;
  label: string;
  language: string;
}

export const CodeEditorPanel: React.FC = () => {
  const t = useTranslation();
  const {
    toggleCodeEditor, getCurrentPage, project, setGlobalStyles,
    updateCurrentPageFromCode, currentPageId,
  } = useEditorStore();

  const [viewMode, setViewMode] = useState<ViewMode>('files');
  const [legacyTab, setLegacyTab] = useState<LegacyTab>('html');
  const [activeFilePath, setActiveFilePath] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'synced' | 'error'>('idle');
  const [editedCode, setEditedCode] = useState<string | null>(null);
  const syncTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const page = getCurrentPage();

  const projectFiles = useMemo(() => {
    const { files } = generateFullReactProject(project);
    return files;
  }, [project]);

  const fileTabs = useMemo<FileTab[]>(() => {
    const currentPageName = page.name.replace(/[^a-zA-Z0-9]/g, '') || 'Page';
    const currentPagePath = `src/pages/${currentPageName}.tsx`;

    const priorityFiles = [
      currentPagePath,
      'src/App.tsx',
      'src/index.css',
      'src/main.tsx',
      'package.json',
      'index.html',
      'vite.config.ts',
      'tsconfig.json',
    ];

    const otherPageFiles = Object.keys(projectFiles)
      .filter((p) => p.startsWith('src/pages/') && !priorityFiles.includes(p))
      .sort();

    const allPaths = [...priorityFiles, ...otherPageFiles].filter((p) => projectFiles[p]);

    return allPaths.map((p) => ({
      path: p,
      label: p.split('/').pop() || p,
      language: inferMonacoLanguage(p),
    }));
  }, [projectFiles, page.name]);

  useEffect(() => {
    if (!activeFilePath || !projectFiles[activeFilePath]) {
      const currentPageName = page.name.replace(/[^a-zA-Z0-9]/g, '') || 'Page';
      const pagePath = `src/pages/${currentPageName}.tsx`;
      setActiveFilePath(projectFiles[pagePath] ? pagePath : fileTabs[0]?.path || '');
    }
  }, [fileTabs, activeFilePath, projectFiles, page.name]);

  useEffect(() => {
    setEditedCode(null);
    setSyncStatus('idle');
  }, [activeFilePath, currentPageId]);

  const currentPageFilePath = useMemo(() => {
    return pageToFilePath(page.name);
  }, [page.name]);

  const isCurrentPageFile = activeFilePath === currentPageFilePath;
  const isGlobalCssFile = activeFilePath === 'src/index.css';
  const isEditable = isCurrentPageFile || isGlobalCssFile;

  const code = useMemo(() => {
    if (viewMode === 'legacy') {
      switch (legacyTab) {
        case 'html':
          return generateHTML(page, project.globalStyles);
        case 'all-pages':
          return generateProjectExport(project);
      }
    }
    if (editedCode !== null) return editedCode;
    return projectFiles[activeFilePath] || '';
  }, [viewMode, legacyTab, page, project, activeFilePath, projectFiles, editedCode]);

  const language = useMemo(() => {
    if (viewMode === 'legacy') {
      return legacyTab === 'html' ? 'html' : 'typescript';
    }
    return inferMonacoLanguage(activeFilePath);
  }, [viewMode, legacyTab, activeFilePath]);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const ext = activeFilePath.split('.').pop() || 'txt';
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFilePath.split('/').pop() || `file.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleEditorChange = useCallback((value: string | undefined) => {
    if (value === undefined) return;

    if (viewMode === 'legacy') return;

    if (isGlobalCssFile) {
      setGlobalStyles(value);
      setEditedCode(value);
      setSyncStatus('synced');
      return;
    }

    if (isCurrentPageFile) {
      setEditedCode(value);

      if (syncTimeoutRef.current) {
        clearTimeout(syncTimeoutRef.current);
      }

      syncTimeoutRef.current = setTimeout(() => {
        if (canParseAsPageComponent(value)) {
          const success = updateCurrentPageFromCode(value);
          setSyncStatus(success ? 'synced' : 'error');
        } else {
          setSyncStatus('error');
        }
      }, 800);
    }
  }, [viewMode, isGlobalCssFile, isCurrentPageFile, setGlobalStyles, updateCurrentPageFromCode]);

  const handleApplyCode = useCallback(() => {
    if (editedCode && isCurrentPageFile) {
      const success = updateCurrentPageFromCode(editedCode);
      setSyncStatus(success ? 'synced' : 'error');
    }
  }, [editedCode, isCurrentPageFile, updateCurrentPageFromCode]);

  const handleResetCode = useCallback(() => {
    setEditedCode(null);
    setSyncStatus('idle');
  }, []);

  const handleFileTabClick = (path: string) => {
    if (editedCode !== null && isCurrentPageFile) {
      setEditedCode(null);
    }
    setActiveFilePath(path);
  };

  return (
    <div className="flex flex-col" style={{ height: '350px', backgroundColor: 'var(--color-surface-2)', borderTop: '1px solid var(--color-border-default)' }}>
      <div className="flex items-center justify-between px-2 py-1" style={{ borderBottom: '1px solid var(--color-border-default)' }}>
        <div className="flex items-center gap-1 flex-1 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
          <div className="flex items-center gap-0.5 mr-2" style={{ borderRight: '1px solid var(--color-border-default)', paddingRight: '8px' }}>
            <button
              className="px-2 py-1 text-xs rounded transition-colors"
              style={{
                backgroundColor: viewMode === 'files' ? 'var(--color-accent-subtle)' : undefined,
                color: viewMode === 'files' ? 'var(--color-accent-hover)' : 'var(--color-text-tertiary)',
              }}
              onClick={() => setViewMode('files')}
            >
              <FiCode size={12} className="inline mr-1" />
              Files
            </button>
            <button
              className="px-2 py-1 text-xs rounded transition-colors"
              style={{
                backgroundColor: viewMode === 'legacy' ? 'var(--color-accent-subtle)' : undefined,
                color: viewMode === 'legacy' ? 'var(--color-accent-hover)' : 'var(--color-text-tertiary)',
              }}
              onClick={() => setViewMode('legacy')}
            >
              <FiGlobe size={12} className="inline mr-1" />
              Export
            </button>
          </div>

          {viewMode === 'files' ? (
            <div className="flex items-center gap-0.5 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
              {fileTabs.map((tab) => (
                <button
                  key={tab.path}
                  className="flex items-center gap-1 px-2.5 py-1.5 text-xs rounded whitespace-nowrap transition-colors"
                  style={{
                    backgroundColor: activeFilePath === tab.path ? 'var(--color-surface-3)' : undefined,
                    color: activeFilePath === tab.path ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                    borderBottom: activeFilePath === tab.path ? '2px solid var(--color-accent-default)' : '2px solid transparent',
                  }}
                  onClick={() => handleFileTabClick(tab.path)}
                  onMouseEnter={(e) => { if (activeFilePath !== tab.path) { e.currentTarget.style.backgroundColor = 'var(--color-surface-3)'; } }}
                  onMouseLeave={(e) => { if (activeFilePath !== tab.path) { e.currentTarget.style.backgroundColor = ''; } }}
                >
                  <FileIcon path={tab.path} />
                  {tab.label}
                  {tab.path === currentPageFilePath && (
                    <span className="text-[9px] px-1 rounded" style={{ backgroundColor: 'var(--color-accent-subtle)', color: 'var(--color-accent-default)' }}>
                      active
                    </span>
                  )}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-0.5">
              {[
                { id: 'html' as LegacyTab, label: 'HTML', icon: <FiGlobe size={12} /> },
                { id: 'all-pages' as LegacyTab, label: 'الكل', icon: <FiFile size={12} /> },
              ].map((tab) => (
                <button
                  key={tab.id}
                  className="flex items-center gap-1 px-2.5 py-1.5 text-xs rounded transition-colors"
                  style={{
                    backgroundColor: legacyTab === tab.id ? 'var(--color-accent-subtle)' : undefined,
                    color: legacyTab === tab.id ? 'var(--color-accent-hover)' : 'var(--color-text-secondary)',
                  }}
                  onClick={() => setLegacyTab(tab.id)}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 ml-2 flex-shrink-0">
          {viewMode === 'files' && isEditable && syncStatus !== 'idle' && (
            <span className={`flex items-center gap-1 text-xs px-2 py-1 rounded ${syncStatus === 'synced' ? 'text-green-400' : 'text-red-400'}`}>
              {syncStatus === 'synced' ? <FiCheck size={12} /> : <FiAlertCircle size={12} />}
              {syncStatus === 'synced' ? 'Synced' : 'Parse error'}
            </span>
          )}
          {viewMode === 'files' && isCurrentPageFile && editedCode !== null && (
            <>
              <button
                className="flex items-center gap-1 px-2 py-1 text-xs hover:text-white rounded transition-colors"
                style={{ color: 'var(--color-text-secondary)' }}
                onClick={handleApplyCode}
                title="Apply changes to canvas"
              >
                <FiRefreshCw size={12} />
                Apply
              </button>
              <button
                className="flex items-center gap-1 px-2 py-1 text-xs hover:text-white rounded transition-colors"
                style={{ color: 'var(--color-text-secondary)' }}
                onClick={handleResetCode}
                title="Reset to generated code"
              >
                Reset
              </button>
            </>
          )}
          <button
            className="flex items-center gap-1 px-2 py-1 text-xs hover:text-white rounded transition-colors"
            style={{ color: 'var(--color-text-secondary)' }}
            onClick={handleCopy}
          >
            {copied ? <FiCheck size={12} className="text-green-400" /> : <FiCopy size={12} />}
            {copied ? 'تم' : t.codeEditor.copyCode}
          </button>
          <button
            className="flex items-center gap-1 px-2 py-1 text-xs hover:text-white rounded transition-colors"
            style={{ color: 'var(--color-text-secondary)' }}
            onClick={handleDownload}
          >
            <FiDownload size={12} />
          </button>
          <button
            className="p-1 hover:text-white rounded transition-colors"
            style={{ color: 'var(--color-text-secondary)' }}
            onClick={toggleCodeEditor}
          >
            <FiX size={14} />
          </button>
        </div>
      </div>

      <div className="flex-1" dir="ltr">
        <Editor
          height="100%"
          language={language}
          value={code}
          theme="vs-dark"
          onChange={handleEditorChange}
          options={{
            readOnly: viewMode === 'legacy' || (viewMode === 'files' && !isEditable),
            minimap: { enabled: false },
            fontSize: 13,
            lineHeight: 20,
            padding: { top: 8 },
            scrollBeyondLastLine: false,
            wordWrap: 'on',
            automaticLayout: true,
            tabSize: 2,
            renderLineHighlight: 'line',
            folding: true,
            lineNumbers: 'on',
            glyphMargin: false,
          }}
        />
      </div>

      {viewMode === 'files' && !isEditable && activeFilePath && (
        <div className="px-3 py-1 text-xs flex items-center gap-1" style={{ color: 'var(--color-text-tertiary)', borderTop: '1px solid var(--color-border-default)' }}>
          <FiFileText size={10} />
          Read-only — switch to the active page file to edit and sync with canvas
        </div>
      )}
      {viewMode === 'files' && isCurrentPageFile && (
        <div className="px-3 py-1 text-xs flex items-center gap-1" style={{ color: 'var(--color-text-tertiary)', borderTop: '1px solid var(--color-border-default)' }}>
          <FiCode size={10} />
          Two-way sync enabled — edits here update the visual canvas
        </div>
      )}
    </div>
  );
};

function FileIcon({ path }: { path: string }) {
  if (path.endsWith('.tsx') || path.endsWith('.ts')) return <FiCode size={11} style={{ color: '#3b82f6' }} />;
  if (path.endsWith('.css')) return <FiFileText size={11} style={{ color: '#a855f7' }} />;
  if (path.endsWith('.html')) return <FiGlobe size={11} style={{ color: '#f97316' }} />;
  if (path.endsWith('.json')) return <FiFile size={11} style={{ color: '#eab308' }} />;
  return <FiFile size={11} />;
}

function inferMonacoLanguage(path: string): string {
  if (path.endsWith('.tsx') || path.endsWith('.ts')) return 'typescript';
  if (path.endsWith('.css')) return 'css';
  if (path.endsWith('.html')) return 'html';
  if (path.endsWith('.json')) return 'json';
  if (path.endsWith('.md')) return 'markdown';
  return 'plaintext';
}
