import React from 'react';
import { useEditorStore } from '../../store/editorStore';
import { useTranslation } from '../../i18n';
import { ComponentLibrary } from './ComponentLibrary';
import { LayersPanel } from './LayersPanel';
import { PagesPanel } from './PagesPanel';
import { AssetsPanel } from './AssetsPanel';
import { FiBox, FiLayers, FiFile, FiImage } from 'react-icons/fi';

export const LeftPanel: React.FC = () => {
  const t = useTranslation();
  const { leftPanelTab, setLeftPanelTab } = useEditorStore();

  const tabs = [
    { id: 'components' as const, label: t.leftPanel.components, icon: <FiBox size={16} /> },
    { id: 'layers' as const, label: t.leftPanel.layers, icon: <FiLayers size={16} /> },
    { id: 'pages' as const, label: t.leftPanel.pages, icon: <FiFile size={16} /> },
    { id: 'assets' as const, label: t.leftPanel.assets, icon: <FiImage size={16} /> },
  ];

  return (
    <div
      className="w-72 flex flex-col h-full relative panel-noise"
      style={{
        background: 'var(--color-surface-1)',
        borderLeft: '1px solid var(--color-border-subtle)',
      }}
    >
      <div
        className="pill-tab-group mx-2 mt-2"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`pill-tab ${leftPanelTab === tab.id ? 'active' : ''}`}
            onClick={() => setLeftPanelTab(tab.id)}
            title={tab.label}
          >
            {tab.icon}
            <span style={{ fontSize: '11px' }}>{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-hidden mt-1">
        {leftPanelTab === 'components' && <ComponentLibrary />}
        {leftPanelTab === 'layers' && <LayersPanel />}
        {leftPanelTab === 'pages' && <PagesPanel />}
        {leftPanelTab === 'assets' && <AssetsPanel />}
      </div>
    </div>
  );
};
