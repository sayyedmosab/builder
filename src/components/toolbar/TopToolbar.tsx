import React, { useState } from 'react';
import { useEditorStore } from '../../store/editorStore';
import { useAuthStore } from '../../store/authStore';
import { useTranslation } from '../../i18n';
import {
  FiMonitor, FiTablet, FiSmartphone, FiZoomIn, FiZoomOut,
  FiGrid, FiEye, FiCode, FiMessageSquare, FiSave,
  FiRotateCcw, FiRotateCw, FiLayout, FiArrowRight,
  FiDownload,
} from 'react-icons/fi';
import { generateHTML } from '../../utils/codeGenerator';

export const TopToolbar: React.FC = () => {
  const t = useTranslation();
  const {
    viewportSize, setViewportSize, zoom, setZoom,
    showGrid, toggleGrid, showOutlines, toggleOutlines,
    toggleCodeEditor, toggleAIPanel, showCodeEditor, showAIPanel,
    undo, redo, historyIndex, history,
    saveProject, project, setProjectName, getCurrentPage,
  } = useEditorStore();
  const { setView, updateProjectMeta } = useAuthStore();

  const [editing, setEditing] = useState(false);

  const handleBackToDashboard = () => {
    saveProject();
    updateProjectMeta(project.id, {
      name: project.name,
      updatedAt: new Date().toISOString(),
      pageCount: project.pages.length,
    });
    setView('dashboard');
  };

  const handleExportHTML = () => {
    const page = getCurrentPage();
    const html = generateHTML(page, project.globalStyles);
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${page.name || 'page'}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-14 bg-[#1a1a2e] border-b border-[#2a2a4a] flex items-center justify-between px-4 select-none">
      {/* Right: Back + Project name + undo/redo */}
      <div className="flex items-center gap-3">
        <button
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-white bg-[#2a2a4a] hover:bg-[#3a3a5a] px-3 py-2 rounded-lg transition-colors"
          onClick={handleBackToDashboard}
          title={t.toolbar.backToDashboard}
        >
          <FiArrowRight size={16} />
          <span className="hidden md:inline">{t.toolbar.backToDashboard}</span>
        </button>

        <div className="w-px h-7 bg-[#2a2a4a]" />

        <div className="flex items-center gap-2">
          <FiLayout className="text-blue-400" size={20} />
          {editing ? (
            <input
              className="bg-[#2a2a4a] text-white text-base px-3 py-1.5 rounded-lg outline-none border border-blue-500 w-48"
              value={project.name}
              autoFocus
              onChange={(e) => setProjectName(e.target.value)}
              onBlur={() => setEditing(false)}
              onKeyDown={(e) => e.key === 'Enter' && setEditing(false)}
            />
          ) : (
            <span
              className="text-white text-base font-bold cursor-pointer hover:text-blue-300 transition-colors"
              onDoubleClick={() => setEditing(true)}
              title={t.toolbar.doubleClickRename}
            >
              {project.name}
            </span>
          )}
        </div>

        <div className="w-px h-7 bg-[#2a2a4a]" />

        <div className="flex items-center gap-1">
          <ToolbarButton icon={<FiRotateCcw size={16} />} onClick={undo} disabled={historyIndex < 0} tooltip={t.toolbar.undo + ' (Ctrl+Z)'} />
          <ToolbarButton icon={<FiRotateCw size={16} />} onClick={redo} disabled={historyIndex >= history.length - 1} tooltip={t.toolbar.redo + ' (Ctrl+Shift+Z)'} />
        </div>
      </div>

      {/* Center: Viewport + Zoom */}
      <div className="flex items-center gap-3">
        <div className="flex items-center bg-[#2a2a4a] rounded-lg p-0.5">
          <ViewportButton icon={<FiMonitor size={16} />} active={viewportSize === 'desktop'} onClick={() => setViewportSize('desktop')} tooltip={t.toolbar.desktop} />
          <ViewportButton icon={<FiTablet size={16} />} active={viewportSize === 'tablet'} onClick={() => setViewportSize('tablet')} tooltip={t.toolbar.tablet} />
          <ViewportButton icon={<FiSmartphone size={16} />} active={viewportSize === 'mobile'} onClick={() => setViewportSize('mobile')} tooltip={t.toolbar.mobile} />
        </div>

        <div className="flex items-center gap-1.5">
          <ToolbarButton icon={<FiZoomOut size={16} />} onClick={() => setZoom(zoom - 10)} tooltip={t.toolbar.zoomOut} />
          <span className="text-sm text-gray-400 w-12 text-center font-mono" dir="ltr">{zoom}%</span>
          <ToolbarButton icon={<FiZoomIn size={16} />} onClick={() => setZoom(zoom + 10)} tooltip={t.toolbar.zoomIn} />
        </div>
      </div>

      {/* Left: Toggle tools */}
      <div className="flex items-center gap-1.5">
        <ToolbarButton icon={<FiGrid size={16} />} onClick={toggleGrid} active={showGrid} tooltip={t.toolbar.toggleGrid} />
        <ToolbarButton icon={<FiEye size={16} />} onClick={toggleOutlines} active={showOutlines} tooltip={t.toolbar.toggleOutlines} />
        <ToolbarButton icon={<FiCode size={16} />} onClick={toggleCodeEditor} active={showCodeEditor} tooltip={t.toolbar.codeEditor} />
        <ToolbarButton icon={<FiMessageSquare size={16} />} onClick={toggleAIPanel} active={showAIPanel} tooltip={t.toolbar.aiAssistant} />
        <div className="w-px h-7 bg-[#2a2a4a]" />
        <ToolbarButton icon={<FiDownload size={16} />} onClick={handleExportHTML} tooltip={t.toolbar.exportCode} />
        <ToolbarButton icon={<FiSave size={16} />} onClick={saveProject} tooltip={t.toolbar.save} />
      </div>
    </div>
  );
};

const ToolbarButton: React.FC<{
  icon: React.ReactNode;
  onClick: () => void;
  tooltip?: string;
  active?: boolean;
  disabled?: boolean;
}> = ({ icon, onClick, tooltip, active, disabled }) => (
  <button
    className={`p-2 rounded-lg transition-colors ${
      disabled
        ? 'text-gray-600 cursor-not-allowed'
        : active
        ? 'text-blue-400 bg-blue-500/20'
        : 'text-gray-400 hover:text-white hover:bg-[#2a2a4a]'
    }`}
    onClick={onClick}
    disabled={disabled}
    title={tooltip}
  >
    {icon}
  </button>
);

const ViewportButton: React.FC<{
  icon: React.ReactNode;
  active: boolean;
  onClick: () => void;
  tooltip?: string;
}> = ({ icon, active, onClick, tooltip }) => (
  <button
    className={`px-3 py-1.5 rounded-md transition-colors ${
      active ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
    }`}
    onClick={onClick}
    title={tooltip}
  >
    {icon}
  </button>
);
