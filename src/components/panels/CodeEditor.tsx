import React, { useState, useMemo } from 'react';
import Editor from '@monaco-editor/react';
import { useEditorStore } from '../../store/editorStore';
import { useTranslation } from '../../i18n';
import { generateReactCode, generateHTML, generateProjectExport } from '../../utils/codeGenerator';
import {
  FiX, FiCopy, FiDownload, FiCheck, FiCode,
  FiFileText, FiGlobe, FiFile,
} from 'react-icons/fi';

type CodeTab = 'react' | 'html' | 'global-css' | 'all-pages';

export const CodeEditorPanel: React.FC = () => {
  const t = useTranslation();
  const { toggleCodeEditor, getCurrentPage, project, setGlobalStyles } = useEditorStore();
  const [activeTab, setActiveTab] = useState<CodeTab>('react');
  const [copied, setCopied] = useState(false);
  const page = getCurrentPage();

  const code = useMemo(() => {
    switch (activeTab) {
      case 'react':
        return generateReactCode(page);
      case 'html':
        return generateHTML(page, project.globalStyles);
      case 'global-css':
        return project.globalStyles;
      case 'all-pages':
        return generateProjectExport(project);
    }
  }, [activeTab, page, project]);

  const language = useMemo(() => {
    switch (activeTab) {
      case 'react':
      case 'all-pages':
        return 'typescript';
      case 'html':
        return 'html';
      case 'global-css':
        return 'css';
    }
  }, [activeTab]);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const extensions: Record<CodeTab, string> = {
      react: '.tsx',
      html: '.html',
      'global-css': '.css',
      'all-pages': '.tsx',
    };
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${page.name.toLowerCase().replace(/\s+/g, '-')}${extensions[activeTab]}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleEditorChange = (value: string | undefined) => {
    if (activeTab === 'global-css' && value !== undefined) {
      setGlobalStyles(value);
    }
  };

  const tabs: { id: CodeTab; label: string; icon: React.ReactNode }[] = [
    { id: 'react', label: 'React', icon: <FiCode size={14} /> },
    { id: 'html', label: 'HTML', icon: <FiGlobe size={14} /> },
    { id: 'global-css', label: 'CSS', icon: <FiFileText size={14} /> },
    { id: 'all-pages', label: 'الكل', icon: <FiFile size={14} /> },
  ];

  return (
    <div className="bg-[#1e1e36] border-t border-[#2a2a4a] flex flex-col" style={{ height: '350px' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-[#2a2a4a]">
        <div className="flex items-center gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg transition-colors ${
                activeTab === tab.id
                  ? 'bg-blue-600/20 text-blue-400'
                  : 'text-gray-400 hover:text-white hover:bg-[#2a2a4a]'
              }`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <button
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-400 hover:text-white rounded-lg hover:bg-[#2a2a4a]"
            onClick={handleCopy}
          >
            {copied ? <FiCheck size={14} className="text-green-400" /> : <FiCopy size={14} />}
            {copied ? 'تم النسخ' : t.codeEditor.copyCode}
          </button>
          <button
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-400 hover:text-white rounded-lg hover:bg-[#2a2a4a]"
            onClick={handleDownload}
          >
            <FiDownload size={14} />
            تنزيل
          </button>
          <button
            className="p-1.5 text-gray-400 hover:text-white rounded-lg"
            onClick={toggleCodeEditor}
          >
            <FiX size={16} />
          </button>
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1" dir="ltr">
        <Editor
          height="100%"
          language={language}
          value={code}
          theme="vs-dark"
          onChange={handleEditorChange}
          options={{
            readOnly: activeTab !== 'global-css',
            minimap: { enabled: false },
            fontSize: 14,
            lineHeight: 22,
            padding: { top: 8 },
            scrollBeyondLastLine: false,
            wordWrap: 'on',
            automaticLayout: true,
          }}
        />
      </div>
    </div>
  );
};
