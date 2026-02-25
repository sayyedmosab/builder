import React, { useState, useRef } from 'react';
import { useEditorStore } from '../../store/editorStore';
import { useAuthStore } from '../../store/authStore';
import { useTranslation } from '../../i18n';
import {
  FiMonitor, FiTablet, FiSmartphone, FiZoomIn, FiZoomOut,
  FiGrid, FiEye, FiCode, FiMessageSquare, FiSave,
  FiRotateCcw, FiRotateCw, FiLayout, FiArrowLeft,
  FiDownload, FiPackage, FiPlay, FiUpload, FiGithub,
} from 'react-icons/fi';
import { generateHTML } from '../../utils/codeGenerator';
import { downloadProjectAsZip } from '../../utils/reactProjectGenerator';
import { importReactProjectFromZip } from '../../utils/reactProjectImporter';
import toast from 'react-hot-toast';

export const TopToolbar: React.FC = () => {
  const t = useTranslation();
  const {
    viewportSize, setViewportSize, zoom, setZoom,
    showGrid, toggleGrid, showOutlines, toggleOutlines,
    toggleCodeEditor, toggleAIPanel, showCodeEditor, showAIPanel,
    undo, redo, historyIndex, history,
    saveProject, project, setProjectName, getCurrentPage,
    previewMode, togglePreviewMode,
    importReactProject,
    toggleGitHubModal,
  } = useEditorStore();
  const { setView, updateProjectMeta } = useAuthStore();

  const [editing, setEditing] = useState(false);
  const importFileRef = useRef<HTMLInputElement>(null);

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

  const handleDownloadProject = () => {
    downloadProjectAsZip(project);
  };

  const handleImportProject = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.zip')) {
      toast.error(t.toolbar.importZipOnly || 'Please select a .zip file');
      return;
    }

    try {
      const result = await importReactProjectFromZip(file);
      importReactProject(result);
      toast.success(
        `${t.toolbar.importSuccess || 'Project imported'}: ${result.pages.length} ${t.leftPanel.pages || 'pages'}`
      );
    } catch (err) {
      console.error('Import failed:', err);
      toast.error(t.toolbar.importError || 'Failed to import project');
    }

    if (importFileRef.current) {
      importFileRef.current.value = '';
    }
  };

  const canUndo = historyIndex >= 0;
  const canRedo = historyIndex < history.length - 1;

  return (
    <div
      className="h-11 flex items-center justify-between px-3 select-none"
      style={{
        background: 'var(--color-surface-1)',
        boxShadow: '0 1px 0 var(--color-border-subtle), 0 1px 8px rgba(0,0,0,0.3)',
      }}
    >
      <div className="flex items-center gap-2.5">
        <button
          className="toolbar-btn flex items-center gap-2 text-[11px] font-medium px-2.5 py-1.5 rounded-md"
          style={{
            color: 'var(--color-text-secondary)',
            background: 'var(--color-surface-3)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'var(--color-accent-subtle)';
            e.currentTarget.style.color = 'var(--color-text-primary)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'var(--color-surface-3)';
            e.currentTarget.style.color = 'var(--color-text-secondary)';
          }}
          onClick={handleBackToDashboard}
          title={t.toolbar.backToDashboard}
        >
          <FiArrowLeft size={16} />
          <span className="hidden md:inline">{t.toolbar.backToDashboard}</span>
        </button>

        <div className="w-px h-5" style={{ background: 'var(--color-border-default)' }} />

        <div className="flex items-center gap-2">
          <FiLayout style={{ color: 'var(--color-accent)' }} size={16} />
          {editing ? (
            <input
              className="text-sm px-2 py-1 rounded-md outline-none w-44"
              style={{
                background: 'var(--color-surface-3)',
                color: 'var(--color-text-primary)',
                border: '1px solid var(--color-accent)',
              }}
              value={project.name}
              autoFocus
              onChange={(e) => setProjectName(e.target.value)}
              onBlur={() => setEditing(false)}
              onKeyDown={(e) => e.key === 'Enter' && setEditing(false)}
            />
          ) : (
            <span
              className="text-sm font-semibold cursor-pointer"
              style={{ color: 'var(--color-text-primary)' }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-accent-hover)'}
              onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-text-primary)'}
              onDoubleClick={() => setEditing(true)}
              title={t.toolbar.doubleClickRename}
            >
              {project.name}
            </span>
          )}
        </div>

        <div className="w-px h-5" style={{ background: 'var(--color-border-default)' }} />

        <div className="flex items-center gap-0.5">
          <ToolbarButton icon={<FiRotateCcw size={16} />} onClick={undo} disabled={!canUndo} tooltip={t.toolbar.undo + ' (Ctrl+Z)'} />
          <ToolbarButton icon={<FiRotateCw size={16} />} onClick={redo} disabled={!canRedo} tooltip={t.toolbar.redo + ' (Ctrl+Shift+Z)'} />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="pill-tab-group">
          <ViewportButton icon={<FiMonitor size={16} />} active={viewportSize === 'desktop'} onClick={() => setViewportSize('desktop')} tooltip={t.toolbar.desktop} />
          <ViewportButton icon={<FiTablet size={16} />} active={viewportSize === 'tablet'} onClick={() => setViewportSize('tablet')} tooltip={t.toolbar.tablet} />
          <ViewportButton icon={<FiSmartphone size={16} />} active={viewportSize === 'mobile'} onClick={() => setViewportSize('mobile')} tooltip={t.toolbar.mobile} />
        </div>

        <div className="flex items-center gap-1">
          <ToolbarButton icon={<FiZoomOut size={16} />} onClick={() => setZoom(zoom - 10)} tooltip={t.toolbar.zoomOut} />
          <button
            className="toolbar-btn text-[11px] font-mono w-11 text-center py-1 rounded-md cursor-pointer"
            style={{ color: 'var(--color-text-secondary)', background: 'transparent' }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            onClick={() => setZoom(100)}
            title="Reset zoom"
            dir="ltr"
          >
            {zoom}%
          </button>
          <ToolbarButton icon={<FiZoomIn size={16} />} onClick={() => setZoom(zoom + 10)} tooltip={t.toolbar.zoomIn} />
        </div>
      </div>

      <div className="flex items-center gap-1">
        <ToolbarButton icon={<FiPlay size={16} />} onClick={togglePreviewMode} active={previewMode} tooltip={t.toolbar.preview} />
        <div className="w-px h-5" style={{ background: 'var(--color-border-default)' }} />
        <ToolbarButton icon={<FiGrid size={16} />} onClick={toggleGrid} active={showGrid} tooltip={t.toolbar.toggleGrid} />
        <ToolbarButton icon={<FiEye size={16} />} onClick={toggleOutlines} active={showOutlines} tooltip={t.toolbar.toggleOutlines} />
        <ToolbarButton icon={<FiCode size={16} />} onClick={toggleCodeEditor} active={showCodeEditor} tooltip={t.toolbar.codeEditor} />
        <ToolbarButton icon={<FiMessageSquare size={16} />} onClick={toggleAIPanel} active={showAIPanel} tooltip={t.toolbar.aiAssistant} />
        <div className="w-px h-5" style={{ background: 'var(--color-border-default)' }} />
        <ToolbarButton icon={<FiUpload size={16} />} onClick={() => importFileRef.current?.click()} tooltip={t.toolbar.importProject || 'Import Project (ZIP)'} />
        <ToolbarButton icon={<FiDownload size={16} />} onClick={handleExportHTML} tooltip={t.toolbar.exportCode} />
        <ToolbarButton icon={<FiPackage size={16} />} onClick={handleDownloadProject} tooltip="Download Project (ZIP)" />
        <ToolbarButton icon={<FiGithub size={16} />} onClick={toggleGitHubModal} tooltip="GitHub" />
        <ToolbarButton icon={<FiSave size={16} />} onClick={saveProject} tooltip={t.toolbar.save} />
        <input
          ref={importFileRef}
          type="file"
          accept=".zip"
          onChange={handleImportProject}
          className="hidden"
        />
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
    className="toolbar-btn p-1.5 rounded-md"
    style={{
      color: disabled
        ? 'var(--color-text-tertiary)'
        : active
        ? 'var(--color-accent-hover)'
        : 'var(--color-icon-default)',
      background: active ? 'var(--color-accent-subtle)' : 'transparent',
      opacity: disabled ? 0.25 : 1,
      cursor: disabled ? 'not-allowed' : 'pointer',
      pointerEvents: disabled ? 'none' : 'auto',
    }}
    onMouseEnter={(e) => {
      if (!disabled && !active) {
        e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
        e.currentTarget.style.color = 'var(--color-icon-active)';
      }
    }}
    onMouseLeave={(e) => {
      if (!disabled && !active) {
        e.currentTarget.style.background = 'transparent';
        e.currentTarget.style.color = 'var(--color-icon-default)';
      }
    }}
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
    className="pill-tab"
    style={{
      background: active ? 'rgba(255,255,255,0.12)' : 'transparent',
      color: active ? 'white' : 'var(--color-icon-default)',
      boxShadow: active ? '0 1px 2px rgba(0,0,0,0.3)' : 'none',
      padding: '5px 10px',
      borderRadius: '6px',
    }}
    onClick={onClick}
    title={tooltip}
  >
    {icon}
  </button>
);
