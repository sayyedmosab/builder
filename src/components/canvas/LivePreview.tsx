import React, { useMemo } from 'react';
import { useEditorStore } from '../../store/editorStore';
import { useTranslation } from '../../i18n';
import { generateHTML } from '../../utils/codeGenerator';

export const LivePreview: React.FC = () => {
  const t = useTranslation();
  const { project, getCurrentPage, viewportSize, zoom } = useEditorStore();

  const page = getCurrentPage();

  const previewHtml = useMemo(() => {
    return generateHTML(page, project.globalStyles);
  }, [page, project.globalStyles]);

  const viewportWidths = {
    desktop: '100%',
    tablet: '768px',
    mobile: '375px',
  };

  return (
    <div
      className="flex-1 overflow-auto canvas-surround relative"
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
    >
      <div
        className="w-full flex items-center justify-center py-2 px-4"
        style={{
          background: 'var(--color-surface-2)',
          borderBottom: '1px solid var(--color-border-subtle)',
        }}
      >
        <div
          className="flex items-center gap-2"
          style={{
            fontSize: '11px',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'var(--color-accent)',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="5 3 19 12 5 21 5 3" />
          </svg>
          {t.toolbar.preview} — {page.name}
        </div>
      </div>

      <div
        className="mx-auto my-8 transition-all duration-300"
        style={{
          width: viewportWidths[viewportSize],
          maxWidth: viewportSize === 'desktop' ? 'calc(100% - 32px)' : undefined,
          transform: `scale(${zoom / 100})`,
          transformOrigin: 'top center',
          flex: 1,
        }}
      >
        <iframe
          srcDoc={previewHtml}
          sandbox="allow-scripts"
          style={{
            width: '100%',
            minHeight: 'calc(100vh - 200px)',
            border: 'none',
            borderRadius: '4px',
            background: 'white',
            boxShadow: '0 0 0 1px rgba(255,255,255,0.08), 0 4px 6px rgba(0,0,0,0.2), 0 20px 60px rgba(0,0,0,0.5), 0 40px 80px rgba(0,0,0,0.3)',
          }}
          title="Live Preview"
        />
      </div>

      <div
        className="text-center mt-4 pb-4"
        style={{
          fontSize: '11px',
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          color: 'var(--color-text-tertiary)',
          opacity: 0.6,
        }}
      >
        {viewportSize === 'desktop' && t.canvas.desktopView}
        {viewportSize === 'tablet' && t.canvas.tabletView}
        {viewportSize === 'mobile' && t.canvas.mobileView}
        {zoom !== 100 && ` (${zoom}%)`}
      </div>
    </div>
  );
};
