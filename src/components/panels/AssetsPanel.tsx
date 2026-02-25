import React, { useState, useRef } from 'react';
import { useEditorStore } from '../../store/editorStore';
import { useTranslation } from '../../i18n';
import { FiPlus, FiTrash2, FiImage, FiVideo, FiFile, FiCopy } from 'react-icons/fi';

export const AssetsPanel: React.FC = () => {
  const t = useTranslation();
  const { project, addAsset, removeAsset } = useEditorStore();
  const [showAddForm, setShowAddForm] = useState(false);
  const [assetUrl, setAssetUrl] = useState('');
  const [assetName, setAssetName] = useState('');
  const [assetType, setAssetType] = useState<'image' | 'video' | 'font' | 'other'>('image');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddFromUrl = () => {
    if (assetUrl.trim()) {
      addAsset({
        name: assetName.trim() || assetUrl.split('/').pop() || 'Asset',
        url: assetUrl.trim(),
        type: assetType,
      });
      setAssetUrl('');
      setAssetName('');
      setShowAddForm(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const url = ev.target?.result as string;
        const type = file.type.startsWith('image/')
          ? 'image'
          : file.type.startsWith('video/')
          ? 'video'
          : 'other';
        addAsset({
          name: file.name,
          url,
          type: type as 'image' | 'video' | 'other',
          size: file.size,
        });
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'image': return <FiImage size={16} className="text-blue-400" />;
      case 'video': return <FiVideo size={16} className="text-purple-400" />;
      default: return <FiFile size={16} className="text-gray-400" />;
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b border-[#2a2a4a] flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">{t.assetsPanel.title}</h3>
        <div className="flex items-center gap-1">
          <button
            className="p-1.5 text-gray-400 hover:text-white hover:bg-[#2a2a4a] rounded-lg text-sm"
            onClick={() => fileInputRef.current?.click()}
            title={t.assetsPanel.upload}
          >
            {t.assetsPanel.upload}
          </button>
          <button
            className="p-1.5 text-gray-400 hover:text-white hover:bg-[#2a2a4a] rounded-lg"
            onClick={() => setShowAddForm(!showAddForm)}
            title={t.assetsPanel.addFromUrl}
          >
            <FiPlus size={16} />
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept="image/*,video/*,.woff,.woff2,.ttf,.otf"
          multiple
          onChange={handleFileUpload}
        />
      </div>

      {showAddForm && (
        <div className="p-3 border-b border-[#2a2a4a] space-y-2">
          <input
            className="w-full bg-[#2a2a4a] text-white text-sm px-3 py-2.5 rounded-lg outline-none border border-transparent focus:border-blue-500"
            placeholder={t.assetsPanel.assetName}
            value={assetName}
            onChange={(e) => setAssetName(e.target.value)}
          />
          <input
            className="w-full bg-[#2a2a4a] text-white text-sm px-3 py-2.5 rounded-lg outline-none border border-transparent focus:border-blue-500"
            placeholder={t.assetsPanel.url}
            value={assetUrl}
            onChange={(e) => setAssetUrl(e.target.value)}
            autoFocus
            dir="ltr"
          />
          <select
            className="w-full bg-[#2a2a4a] text-white text-sm px-3 py-2.5 rounded-lg outline-none border border-transparent focus:border-blue-500"
            value={assetType}
            onChange={(e) => setAssetType(e.target.value as 'image' | 'video' | 'font' | 'other')}
          >
            <option value="image">{t.assetsPanel.image}</option>
            <option value="video">{t.assetsPanel.video}</option>
            <option value="font">{t.assetsPanel.font}</option>
            <option value="other">{t.assetsPanel.other}</option>
          </select>
          <button
            className="w-full bg-blue-600 text-white text-sm py-2.5 rounded-lg hover:bg-blue-700 font-bold"
            onClick={handleAddFromUrl}
          >
            {t.assetsPanel.addAsset}
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-3">
        {project.assets.length === 0 ? (
          <div className="text-center text-gray-500 text-sm py-8">
            {t.assetsPanel.noAssets}
          </div>
        ) : (
          <div className="space-y-2">
            {project.assets.map((asset) => (
              <div
                key={asset.id}
                className="bg-[#2a2a4a] rounded-lg overflow-hidden group"
              >
                {asset.type === 'image' && (
                  <div className="w-full h-24 bg-[#1a1a2e]">
                    <img src={asset.url} alt={asset.name} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="p-2.5 flex items-center gap-2">
                  {getIcon(asset.type)}
                  <span className="text-sm text-gray-300 flex-1 truncate">{asset.name}</span>
                  <button
                    className="p-1 text-gray-500 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => copyUrl(asset.url)}
                    title={t.assetsPanel.copyUrl}
                  >
                    <FiCopy size={13} />
                  </button>
                  <button
                    className="p-1 text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => removeAsset(asset.id)}
                    title={t.assetsPanel.remove}
                  >
                    <FiTrash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
