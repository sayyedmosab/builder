import React from 'react';
import { useEditorStore } from '../../store/editorStore';
import { useTranslation } from '../../i18n';
import { StyleEditor } from './StyleEditor';
import { PropsEditor } from './PropsEditor';
import { FiSliders, FiSettings, FiZap } from 'react-icons/fi';

export const RightPanel: React.FC = () => {
  const t = useTranslation();
  const { rightPanelTab, setRightPanelTab, getSelectedComponent } = useEditorStore();
  const selected = getSelectedComponent();

  const tabs = [
    { id: 'style' as const, label: t.rightPanel.style, icon: <FiSliders size={16} /> },
    { id: 'props' as const, label: t.rightPanel.props, icon: <FiSettings size={16} /> },
    { id: 'advanced' as const, label: t.rightPanel.advanced, icon: <FiZap size={16} /> },
  ];

  return (
    <div
      className="w-80 flex flex-col h-full relative panel-noise"
      style={{
        background: 'var(--color-surface-1)',
        borderRight: '1px solid var(--color-border-subtle)',
      }}
    >
      <div className="pill-tab-group mx-2 mt-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`pill-tab ${rightPanelTab === tab.id ? 'active' : ''}`}
            onClick={() => setRightPanelTab(tab.id)}
          >
            {tab.icon}
            <span style={{ fontSize: '11px' }}>{tab.label}</span>
          </button>
        ))}
      </div>

      {selected && (
        <div
          className="mx-3 mt-2 px-3 py-2 rounded-md"
          style={{
            background: 'var(--color-surface-2)',
            borderTop: '1px solid var(--color-border-subtle)',
          }}
        >
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full" style={{ background: 'var(--color-accent)' }} />
            <span className="text-xs truncate" style={{ color: 'var(--color-text-secondary)' }}>{selected.label}</span>
            <span
              className="text-[10px] px-1.5 py-0.5 rounded font-mono"
              style={{ background: 'var(--color-surface-3)', color: 'var(--color-text-tertiary)' }}
              dir="ltr"
            >
              {selected.type}
            </span>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-hidden mt-1">
        {rightPanelTab === 'style' && <StyleEditor />}
        {rightPanelTab === 'props' && <PropsEditor />}
        {rightPanelTab === 'advanced' && <AdvancedPanel />}
      </div>
    </div>
  );
};

const AdvancedPanel: React.FC = () => {
  const t = useTranslation();
  const { getSelectedComponent, selectedComponentId, updateComponentStyles, pushHistory } = useEditorStore();
  const component = getSelectedComponent();

  if (!component) {
    return (
      <div
        className="flex flex-col items-center justify-center h-full p-6 text-center"
        style={{ color: 'var(--color-text-tertiary)', fontSize: '12px', lineHeight: 1.6 }}
      >
        <p>{t.rightPanel.selectForAdvanced}</p>
        <div className="mt-6 w-full max-w-[200px] space-y-2">
          <p className="section-header mb-3">{t.advancedPanel.shortcuts}</p>
          {[
            ['Ctrl+Z', t.advancedPanel.undoKey],
            ['Ctrl+D', t.advancedPanel.duplicateKey],
            ['Delete', t.advancedPanel.deleteKey],
            ['Escape', t.advancedPanel.escapeKey],
          ].map(([key, desc]) => (
            <div key={key} className="flex justify-between items-center" style={{ fontSize: '11px' }}>
              <kbd
                className="font-mono"
                style={{
                  background: 'var(--color-surface-3)',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  fontSize: '10px',
                  color: 'var(--color-text-secondary)',
                }}
                dir="ltr"
              >
                {key}
              </kbd>
              <span style={{ color: 'var(--color-text-tertiary)' }}>{desc}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const [customCSS, setCustomCSS] = React.useState(() => {
    return Object.entries(component.styles)
      .filter(([, v]) => v !== undefined && v !== '')
      .map(([k, v]) => {
        const cssKey = k.replace(/([A-Z])/g, '-$1').toLowerCase();
        return `${cssKey}: ${v};`;
      })
      .join('\n');
  });

  const applyCustomCSS = () => {
    if (!selectedComponentId) return;
    const styles: Record<string, string> = {};
    customCSS.split('\n').forEach((line) => {
      const [key, ...valueParts] = line.split(':');
      if (key && valueParts.length > 0) {
        const cssKey = key.trim();
        const value = valueParts.join(':').replace(';', '').trim();
        const camelKey = cssKey.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
        styles[camelKey] = value;
      }
    });
    updateComponentStyles(selectedComponentId, styles);
    pushHistory('Applied custom CSS');
  };

  return (
    <div className="p-4 space-y-5 overflow-y-auto h-full">
      <div>
        <label className="section-header block mb-2">
          {t.advancedPanel.customCss}
        </label>
        <textarea
          className="w-full text-xs px-3 py-2.5 rounded-lg outline-none font-mono min-h-[180px] resize-y"
          style={{
            background: 'var(--color-surface-2)',
            color: 'var(--color-text-primary)',
            border: '1px solid var(--color-border-default)',
          }}
          onFocus={(e) => e.currentTarget.style.borderColor = 'var(--color-accent)'}
          onBlur={(e) => e.currentTarget.style.borderColor = 'var(--color-border-default)'}
          value={customCSS}
          onChange={(e) => setCustomCSS(e.target.value)}
          placeholder="property: value;"
          spellCheck={false}
          dir="ltr"
        />
        <button
          className="mt-2 w-full text-white text-xs py-2 rounded-lg font-semibold toolbar-btn"
          style={{ background: 'var(--color-accent)' }}
          onMouseEnter={(e) => e.currentTarget.style.background = 'var(--color-accent-hover)'}
          onMouseLeave={(e) => e.currentTarget.style.background = 'var(--color-accent)'}
          onClick={applyCustomCSS}
        >
          {t.advancedPanel.applyStyles}
        </button>
      </div>

      <div>
        <label className="section-header block mb-2">
          {t.advancedPanel.componentInfo}
        </label>
        <div className="space-y-2" style={{ fontSize: '12px' }}>
          {[
            [t.advancedPanel.typeLabel, component.type],
            [t.advancedPanel.children, String(component.children.length)],
            [t.advancedPanel.locked, component.isLocked ? t.advancedPanel.yes : t.advancedPanel.no],
            [t.advancedPanel.hidden, component.isHidden ? t.advancedPanel.yes : t.advancedPanel.no],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between" style={{ color: 'var(--color-text-secondary)' }}>
              <span>{label}:</span>
              <span style={{ color: 'var(--color-text-primary)' }} dir="ltr">{value}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className="section-header block mb-2">
          {t.advancedPanel.shortcuts}
        </label>
        <div className="space-y-2" style={{ fontSize: '11px' }}>
          {[
            ['Delete', t.advancedPanel.deleteKey],
            ['Ctrl+Z', t.advancedPanel.undoKey],
            ['Ctrl+Shift+Z', t.advancedPanel.redoKey],
            ['Ctrl+C', t.advancedPanel.copyKey],
            ['Ctrl+V', t.advancedPanel.pasteKey],
            ['Ctrl+D', t.advancedPanel.duplicateKey],
            ['Ctrl+E', t.advancedPanel.codeEditorKey],
            ['Ctrl+I', t.advancedPanel.aiPanelKey],
            ['Escape', t.advancedPanel.escapeKey],
          ].map(([key, desc]) => (
            <div key={key} className="flex justify-between items-center">
              <kbd
                className="font-mono"
                style={{
                  background: 'var(--color-surface-3)',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  fontSize: '10px',
                  color: 'var(--color-text-secondary)',
                }}
                dir="ltr"
              >
                {key}
              </kbd>
              <span style={{ color: 'var(--color-text-tertiary)' }}>{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
