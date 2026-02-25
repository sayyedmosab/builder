import React from 'react';
import { useEditorStore } from '../../store/editorStore';
import { FiTrash2, FiCopy, FiLock, FiUnlock, FiEye, FiEyeOff } from 'react-icons/fi';

export const PropsEditor: React.FC = () => {
  const {
    getSelectedComponent, selectedComponentId,
    updateComponentProps, updateComponentLabel,
    removeComponent, duplicateComponent,
    toggleComponentLock, toggleComponentVisibility,
    pushHistory,
  } = useEditorStore();

  const component = getSelectedComponent();

  if (!component) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500 text-sm p-4 text-center">
        Select a component to edit its properties
      </div>
    );
  }

  const handlePropChange = (key: string, value: unknown) => {
    if (!selectedComponentId) return;
    updateComponentProps(selectedComponentId, { [key]: value });
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Component info */}
      <div className="p-3 border-b border-[#2a2a4a]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">
            {component.type}
          </span>
          <div className="flex items-center gap-1">
            <button
              className={`p-1 rounded ${component.isLocked ? 'text-yellow-400' : 'text-gray-500 hover:text-white'}`}
              onClick={() => toggleComponentLock(component.id)}
              title={component.isLocked ? 'Unlock' : 'Lock'}
            >
              {component.isLocked ? <FiLock size={12} /> : <FiUnlock size={12} />}
            </button>
            <button
              className={`p-1 rounded ${component.isHidden ? 'text-yellow-400' : 'text-gray-500 hover:text-white'}`}
              onClick={() => toggleComponentVisibility(component.id)}
              title={component.isHidden ? 'Show' : 'Hide'}
            >
              {component.isHidden ? <FiEyeOff size={12} /> : <FiEye size={12} />}
            </button>
            <button
              className="p-1 rounded text-gray-500 hover:text-white"
              onClick={() => duplicateComponent(component.id)}
              title="Duplicate"
            >
              <FiCopy size={12} />
            </button>
            <button
              className="p-1 rounded text-gray-500 hover:text-red-400"
              onClick={() => removeComponent(component.id)}
              title="Delete"
            >
              <FiTrash2 size={12} />
            </button>
          </div>
        </div>
        <input
          className="w-full bg-[#2a2a4a] text-white text-sm px-3 py-2 rounded-lg outline-none border border-transparent focus:border-blue-500"
          value={component.label}
          onChange={(e) => updateComponentLabel(component.id, e.target.value)}
          onBlur={() => pushHistory('Renamed component')}
          placeholder="Component label"
        />
      </div>

      {/* Properties based on type */}
      <div className="p-3 space-y-3">
        {/* Content prop */}
        {('content' in component.props) && (
          <PropField label="Content">
            {component.type === 'paragraph' || component.type === 'code' ? (
              <textarea
                className="w-full bg-[#1a1a2e] text-white text-xs px-2 py-2 rounded border border-[#3a3a5a] focus:border-blue-500 outline-none min-h-[80px] resize-y"
                value={(component.props.content as string) || ''}
                onChange={(e) => handlePropChange('content', e.target.value)}
                onBlur={() => pushHistory('Updated content')}
              />
            ) : (
              <input
                className="w-full bg-[#1a1a2e] text-white text-xs px-2 py-2 rounded border border-[#3a3a5a] focus:border-blue-500 outline-none"
                value={(component.props.content as string) || ''}
                onChange={(e) => handlePropChange('content', e.target.value)}
                onBlur={() => pushHistory('Updated content')}
              />
            )}
          </PropField>
        )}

        {/* Heading level */}
        {component.type === 'heading' && (
          <PropField label="Level">
            <select
              className="w-full bg-[#1a1a2e] text-white text-xs px-2 py-2 rounded border border-[#3a3a5a] focus:border-blue-500 outline-none"
              value={(component.props.level as string) || 'h2'}
              onChange={(e) => {
                handlePropChange('level', e.target.value);
                pushHistory('Changed heading level');
              }}
            >
              {['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].map((h) => (
                <option key={h} value={h}>{h.toUpperCase()}</option>
              ))}
            </select>
          </PropField>
        )}

        {/* Image props */}
        {component.type === 'image' && (
          <>
            <PropField label="Source URL">
              <input
                className="w-full bg-[#1a1a2e] text-white text-xs px-2 py-2 rounded border border-[#3a3a5a] focus:border-blue-500 outline-none"
                value={(component.props.src as string) || ''}
                onChange={(e) => handlePropChange('src', e.target.value)}
                onBlur={() => pushHistory('Updated image source')}
                placeholder="https://..."
              />
            </PropField>
            <PropField label="Alt Text">
              <input
                className="w-full bg-[#1a1a2e] text-white text-xs px-2 py-2 rounded border border-[#3a3a5a] focus:border-blue-500 outline-none"
                value={(component.props.alt as string) || ''}
                onChange={(e) => handlePropChange('alt', e.target.value)}
                onBlur={() => pushHistory('Updated alt text')}
              />
            </PropField>
          </>
        )}

        {/* Avatar props */}
        {component.type === 'avatar' && (
          <>
            <PropField label="Source URL">
              <input
                className="w-full bg-[#1a1a2e] text-white text-xs px-2 py-2 rounded border border-[#3a3a5a] focus:border-blue-500 outline-none"
                value={(component.props.src as string) || ''}
                onChange={(e) => handlePropChange('src', e.target.value)}
                onBlur={() => pushHistory('Updated avatar source')}
              />
            </PropField>
          </>
        )}

        {/* Link props */}
        {component.type === 'link' && (
          <>
            <PropField label="URL">
              <input
                className="w-full bg-[#1a1a2e] text-white text-xs px-2 py-2 rounded border border-[#3a3a5a] focus:border-blue-500 outline-none"
                value={(component.props.href as string) || ''}
                onChange={(e) => handlePropChange('href', e.target.value)}
                onBlur={() => pushHistory('Updated link URL')}
              />
            </PropField>
            <PropField label="Target">
              <select
                className="w-full bg-[#1a1a2e] text-white text-xs px-2 py-2 rounded border border-[#3a3a5a] focus:border-blue-500 outline-none"
                value={(component.props.target as string) || '_self'}
                onChange={(e) => {
                  handlePropChange('target', e.target.value);
                  pushHistory('Updated link target');
                }}
              >
                <option value="_self">Same window</option>
                <option value="_blank">New window</option>
              </select>
            </PropField>
          </>
        )}

        {/* Input props */}
        {(component.type === 'input' || component.type === 'textarea') && (
          <>
            <PropField label="Placeholder">
              <input
                className="w-full bg-[#1a1a2e] text-white text-xs px-2 py-2 rounded border border-[#3a3a5a] focus:border-blue-500 outline-none"
                value={(component.props.placeholder as string) || ''}
                onChange={(e) => handlePropChange('placeholder', e.target.value)}
                onBlur={() => pushHistory('Updated placeholder')}
              />
            </PropField>
            <PropField label="Name">
              <input
                className="w-full bg-[#1a1a2e] text-white text-xs px-2 py-2 rounded border border-[#3a3a5a] focus:border-blue-500 outline-none"
                value={(component.props.name as string) || ''}
                onChange={(e) => handlePropChange('name', e.target.value)}
                onBlur={() => pushHistory('Updated name')}
              />
            </PropField>
            {component.type === 'input' && (
              <PropField label="Type">
                <select
                  className="w-full bg-[#1a1a2e] text-white text-xs px-2 py-2 rounded border border-[#3a3a5a] focus:border-blue-500 outline-none"
                  value={(component.props.type as string) || 'text'}
                  onChange={(e) => {
                    handlePropChange('type', e.target.value);
                    pushHistory('Changed input type');
                  }}
                >
                  {['text', 'email', 'password', 'number', 'tel', 'url', 'search', 'date', 'time'].map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </PropField>
            )}
          </>
        )}

        {/* Video props */}
        {component.type === 'video' && (
          <PropField label="Source URL">
            <input
              className="w-full bg-[#1a1a2e] text-white text-xs px-2 py-2 rounded border border-[#3a3a5a] focus:border-blue-500 outline-none"
              value={(component.props.src as string) || ''}
              onChange={(e) => handlePropChange('src', e.target.value)}
              onBlur={() => pushHistory('Updated video source')}
            />
          </PropField>
        )}

        {/* List items */}
        {component.type === 'list' && (
          <PropField label="Items">
            <textarea
              className="w-full bg-[#1a1a2e] text-white text-xs px-2 py-2 rounded border border-[#3a3a5a] focus:border-blue-500 outline-none min-h-[80px] resize-y"
              value={((component.props.items as string[]) || []).join('\n')}
              onChange={(e) => handlePropChange('items', e.target.value.split('\n'))}
              onBlur={() => pushHistory('Updated list items')}
              placeholder="One item per line"
            />
          </PropField>
        )}

        {/* Select options */}
        {component.type === 'select' && (
          <PropField label="Options">
            <textarea
              className="w-full bg-[#1a1a2e] text-white text-xs px-2 py-2 rounded border border-[#3a3a5a] focus:border-blue-500 outline-none min-h-[80px] resize-y"
              value={((component.props.options as string[]) || []).join('\n')}
              onChange={(e) => handlePropChange('options', e.target.value.split('\n'))}
              onBlur={() => pushHistory('Updated options')}
              placeholder="One option per line"
            />
          </PropField>
        )}

        {/* Custom HTML */}
        {component.type === 'custom-html' && (
          <PropField label="HTML">
            <textarea
              className="w-full bg-[#1a1a2e] text-white text-xs px-2 py-2 rounded border border-[#3a3a5a] focus:border-blue-500 outline-none min-h-[120px] resize-y font-mono"
              value={(component.props.html as string) || ''}
              onChange={(e) => handlePropChange('html', e.target.value)}
              onBlur={() => pushHistory('Updated HTML')}
            />
          </PropField>
        )}

        {/* Code language */}
        {component.type === 'code' && (
          <PropField label="Language">
            <select
              className="w-full bg-[#1a1a2e] text-white text-xs px-2 py-2 rounded border border-[#3a3a5a] focus:border-blue-500 outline-none"
              value={(component.props.language as string) || 'javascript'}
              onChange={(e) => {
                handlePropChange('language', e.target.value);
                pushHistory('Changed language');
              }}
            >
              {['javascript', 'typescript', 'html', 'css', 'python', 'json', 'bash', 'jsx', 'tsx'].map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </PropField>
        )}

        {/* Component ID (read-only) */}
        <PropField label="ID">
          <input
            className="w-full bg-[#1a1a2e] text-gray-500 text-xs px-2 py-2 rounded border border-[#3a3a5a] outline-none cursor-text"
            value={component.id}
            readOnly
            onClick={(e) => {
              (e.target as HTMLInputElement).select();
              navigator.clipboard.writeText(component.id);
            }}
            title="Click to copy ID"
          />
        </PropField>
      </div>
    </div>
  );
};

const PropField: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div>
    <label className="text-xs text-gray-400 mb-1 block">{label}</label>
    {children}
  </div>
);
