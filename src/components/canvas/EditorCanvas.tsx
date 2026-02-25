import React, { useState } from 'react';
import { useEditorStore } from '../../store/editorStore';
import { useTranslation } from '../../i18n';
import { ComponentRenderer } from './ComponentRenderer';
import type { ComponentType } from '../../types/editor';

export const EditorCanvas: React.FC = () => {
  const t = useTranslation();
  const {
    getCurrentPage, viewportSize, zoom, showGrid,
    selectComponent, addComponent, project,
  } = useEditorStore();

  const page = getCurrentPage();
  const [isDragOver, setIsDragOver] = useState(false);

  const viewportWidths = {
    desktop: '100%',
    tablet: '768px',
    mobile: '375px',
  };

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      selectComponent(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    const componentId = e.dataTransfer.types.includes('component-id');
    e.dataTransfer.dropEffect = componentId ? 'move' : 'copy';
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const componentType = e.dataTransfer.getData('component-type');
    const componentId = e.dataTransfer.getData('component-id');
    if (componentType) {
      addComponent(componentType as ComponentType, null);
    } else if (componentId) {
      const { moveComponent, getCurrentPage } = useEditorStore.getState();
      const currentPage = getCurrentPage();
      moveComponent(componentId, null, currentPage.components.length);
    }
  };

  return (
    <div
      className="flex-1 overflow-auto canvas-surround relative"
      onClick={handleCanvasClick}
    >
      {showGrid && (
        <div
          className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            backgroundImage: 'linear-gradient(rgba(99,102,241,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.2) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        />
      )}

      <style>{project.globalStyles}</style>

      <div
        className="mx-auto my-8 transition-all duration-300"
        style={{
          width: viewportWidths[viewportSize],
          maxWidth: viewportSize === 'desktop' ? 'calc(100% - 32px)' : undefined,
          transform: `scale(${zoom / 100})`,
          transformOrigin: 'top center',
        }}
      >
        <div
          className={`canvas-frame min-h-[calc(100vh-200px)] bg-white transition-all ${
            isDragOver ? 'ring-2 ring-indigo-500 ring-offset-2' : ''
          }`}
          style={{
            borderRadius: '4px',
            boxShadow: '0 0 0 1px rgba(255,255,255,0.08), 0 4px 6px rgba(0,0,0,0.2), 0 20px 60px rgba(0,0,0,0.5), 0 40px 80px rgba(0,0,0,0.3)',
            ringOffsetColor: 'var(--color-base)',
          }}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleCanvasClick}
        >
          {page.components.length > 0 ? (
            page.components.map((comp) => (
              <ComponentRenderer key={comp.id} component={comp} />
            ))
          ) : (
            <EmptyCanvas />
          )}
        </div>

        <div
          className="text-center mt-4"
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
    </div>
  );
};

const EmptyCanvas: React.FC = () => {
  const t = useTranslation();
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-8">
      <div
        className="flex items-center justify-center"
        style={{
          width: '72px',
          height: '72px',
          border: '2px dashed rgba(0,0,0,0.15)',
          borderRadius: '16px',
          color: 'rgba(0,0,0,0.2)',
        }}
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="12" y1="8" x2="12" y2="16" />
          <line x1="8" y1="12" x2="16" y2="12" />
        </svg>
      </div>
      <h3
        className="mt-4"
        style={{
          fontSize: '18px',
          fontWeight: 300,
          color: 'rgba(0,0,0,0.4)',
          letterSpacing: '-0.01em',
        }}
      >
        {t.canvas.startBuilding}
      </h3>
      <p
        className="text-center max-w-sm mt-2"
        style={{
          fontSize: '13px',
          fontWeight: 400,
          color: 'rgba(0,0,0,0.3)',
          lineHeight: 1.6,
        }}
      >
        {t.canvas.dragAndDrop}
      </p>
      <div className="flex items-center gap-3 mt-5" style={{ fontSize: '12px', color: 'rgba(0,0,0,0.35)' }}>
        <kbd
          className="font-mono"
          style={{
            background: 'rgba(0,0,0,0.06)',
            border: '1px solid rgba(0,0,0,0.12)',
            borderBottomWidth: '2px',
            borderRadius: '4px',
            padding: '2px 6px',
            fontSize: '11px',
          }}
          dir="ltr"
        >
          Ctrl+I
        </kbd>
        <span>{t.canvas.aiShortcut}</span>
        <span className="mx-1" style={{ opacity: 0.3 }}>·</span>
        <kbd
          className="font-mono"
          style={{
            background: 'rgba(0,0,0,0.06)',
            border: '1px solid rgba(0,0,0,0.12)',
            borderBottomWidth: '2px',
            borderRadius: '4px',
            padding: '2px 6px',
            fontSize: '11px',
          }}
          dir="ltr"
        >
          Ctrl+E
        </kbd>
        <span>{t.canvas.codeShortcut}</span>
      </div>
    </div>
  );
};
