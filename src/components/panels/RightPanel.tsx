import React from 'react';
import { useEditorStore } from '../../store/editorStore';
import { useTranslation } from '../../i18n';
import { StyleEditor } from './StyleEditor';
import { PropsEditor } from './PropsEditor';
import { FiSliders, FiSettings, FiTool } from 'react-icons/fi';

export const RightPanel: React.FC = () => {
  const t = useTranslation();
  const { rightPanelTab, setRightPanelTab, getSelectedComponent } = useEditorStore();
  const selected = getSelectedComponent();

  const tabs = [
    { id: 'style' as const, label: t.rightPanel.style, icon: <FiSliders size={16} /> },
    { id: 'props' as const, label: t.rightPanel.props, icon: <FiSettings size={16} /> },
    { id: 'advanced' as const, label: t.rightPanel.advanced, icon: <FiTool size={16} /> },
  ];

  return (
    <div className="w-80 bg-[#1e1e36] border-r border-[#2a2a4a] flex flex-col h-full">
      {/* Tab bar */}
      <div className="flex border-b border-[#2a2a4a]">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-sm transition-colors ${
              rightPanelTab === tab.id
                ? 'text-blue-400 border-b-2 border-blue-400 bg-blue-600/10'
                : 'text-gray-500 hover:text-gray-300'
            }`}
            onClick={() => setRightPanelTab(tab.id)}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Selected component info */}
      {selected && (
        <div className="px-4 py-2.5 bg-[#1a1a2e] border-b border-[#2a2a4a]">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-blue-500 rounded-full" />
            <span className="text-sm text-gray-300 truncate">{selected.label}</span>
            <span className="text-xs text-gray-500 bg-[#2a2a4a] px-2 py-0.5 rounded" dir="ltr">{selected.type}</span>
          </div>
        </div>
      )}

      {/* Panel content */}
      <div className="flex-1 overflow-hidden">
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
      <div className="flex items-center justify-center h-full text-gray-500 text-base p-6 text-center">
        {t.rightPanel.selectForAdvanced}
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
        <label className="text-sm text-gray-400 font-semibold block mb-2">
          {t.advancedPanel.customCss}
        </label>
        <textarea
          className="w-full bg-[#1a1a2e] text-white text-sm px-3 py-2.5 rounded-lg border border-[#3a3a5a] focus:border-blue-500 outline-none font-mono min-h-[180px] resize-y"
          value={customCSS}
          onChange={(e) => setCustomCSS(e.target.value)}
          placeholder="property: value;"
          spellCheck={false}
          dir="ltr"
        />
        <button
          className="mt-2 w-full bg-blue-600 text-white text-sm py-2.5 rounded-lg hover:bg-blue-700 font-bold transition-colors"
          onClick={applyCustomCSS}
        >
          {t.advancedPanel.applyStyles}
        </button>
      </div>

      <div>
        <label className="text-sm text-gray-400 font-semibold block mb-2">
          {t.advancedPanel.componentInfo}
        </label>
        <div className="text-sm text-gray-400 space-y-2">
          <div className="flex justify-between">
            <span>{t.advancedPanel.typeLabel}:</span>
            <span className="text-gray-300" dir="ltr">{component.type}</span>
          </div>
          <div className="flex justify-between">
            <span>{t.advancedPanel.children}:</span>
            <span className="text-gray-300">{component.children.length}</span>
          </div>
          <div className="flex justify-between">
            <span>{t.advancedPanel.locked}:</span>
            <span className="text-gray-300">{component.isLocked ? t.advancedPanel.yes : t.advancedPanel.no}</span>
          </div>
          <div className="flex justify-between">
            <span>{t.advancedPanel.hidden}:</span>
            <span className="text-gray-300">{component.isHidden ? t.advancedPanel.yes : t.advancedPanel.no}</span>
          </div>
        </div>
      </div>

      <div>
        <label className="text-sm text-gray-400 font-semibold block mb-2">
          {t.advancedPanel.shortcuts}
        </label>
        <div className="text-sm text-gray-400 space-y-2">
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
              <kbd className="bg-[#2a2a4a] px-2 py-1 rounded text-gray-300 font-mono text-xs" dir="ltr">
                {key}
              </kbd>
              <span>{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
