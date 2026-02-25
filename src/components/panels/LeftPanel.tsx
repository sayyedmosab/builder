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
    { id: 'components' as const, label: t.leftPanel.components, icon: <FiBox size={18} /> },
    { id: 'layers' as const, label: t.leftPanel.layers, icon: <FiLayers size={18} /> },
    { id: 'pages' as const, label: t.leftPanel.pages, icon: <FiFile size={18} /> },
    { id: 'assets' as const, label: t.leftPanel.assets, icon: <FiImage size={18} /> },
  ];

  return (
    <div className="w-72 bg-[#1e1e36] border-l border-[#2a2a4a] flex flex-col h-full">
      {/* Tab bar */}
      <div className="flex border-b border-[#2a2a4a]">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`flex-1 flex flex-col items-center gap-1 py-3 px-1 text-xs transition-colors ${
              leftPanelTab === tab.id
                ? 'text-blue-400 border-b-2 border-blue-400 bg-blue-600/10'
                : 'text-gray-500 hover:text-gray-300'
            }`}
            onClick={() => setLeftPanelTab(tab.id)}
            title={tab.label}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Panel content */}
      <div className="flex-1 overflow-hidden">
        {leftPanelTab === 'components' && <ComponentLibrary />}
        {leftPanelTab === 'layers' && <LayersPanel />}
        {leftPanelTab === 'pages' && <PagesPanel />}
        {leftPanelTab === 'assets' && <AssetsPanel />}
      </div>
    </div>
  );
};
