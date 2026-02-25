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
      <div className="flex items-center justify-center h-full text-sm p-4 text-center" style={{ color: 'var(--color-text-tertiary)' }}>
        Select a component to edit its properties
      </div>
    );
  }

  const handlePropChange = (key: string, value: unknown) => {
    if (!selectedComponentId) return;
    updateComponentProps(selectedComponentId, { [key]: value });
  };

  const inputStyle = {
    backgroundColor: 'var(--color-surface-1)',
    border: '1px solid var(--color-border-strong)',
  };

  const surfaceInputStyle = {
    backgroundColor: 'var(--color-surface-3)',
    border: '1px solid transparent',
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="p-3" style={{ borderBottom: '1px solid var(--color-border-default)' }}>
        <div className="flex items-center justify-between mb-2">
          <span className="section-header">
            {component.type}
          </span>
          <div className="flex items-center gap-1">
            <button
              className={`p-1 rounded ${component.isLocked ? 'text-yellow-400' : 'hover:text-white'}`}
              style={{ color: component.isLocked ? undefined : 'var(--color-text-tertiary)' }}
              onClick={() => toggleComponentLock(component.id)}
              title={component.isLocked ? 'Unlock' : 'Lock'}
            >
              {component.isLocked ? <FiLock size={12} /> : <FiUnlock size={12} />}
            </button>
            <button
              className={`p-1 rounded ${component.isHidden ? 'text-yellow-400' : 'hover:text-white'}`}
              style={{ color: component.isHidden ? undefined : 'var(--color-text-tertiary)' }}
              onClick={() => toggleComponentVisibility(component.id)}
              title={component.isHidden ? 'Show' : 'Hide'}
            >
              {component.isHidden ? <FiEyeOff size={12} /> : <FiEye size={12} />}
            </button>
            <button
              className="p-1 rounded hover:text-white"
              style={{ color: 'var(--color-text-tertiary)' }}
              onClick={() => duplicateComponent(component.id)}
              title="Duplicate"
            >
              <FiCopy size={12} />
            </button>
            <button
              className="p-1 rounded hover:text-red-400"
              style={{ color: 'var(--color-text-tertiary)' }}
              onClick={() => removeComponent(component.id)}
              title="Delete"
            >
              <FiTrash2 size={12} />
            </button>
          </div>
        </div>
        <input
          className="w-full text-white text-sm px-3 py-2 rounded-lg outline-none focus:border-blue-500"
          style={surfaceInputStyle}
          value={component.label}
          onChange={(e) => updateComponentLabel(component.id, e.target.value)}
          onBlur={() => pushHistory('Renamed component')}
          placeholder="Component label"
        />
      </div>

      <div className="p-3 space-y-3">
        {('content' in component.props) && (
          <PropField label="Content">
            {component.type === 'paragraph' || component.type === 'code' ? (
              <textarea
                className="w-full text-white text-xs px-2 py-2 rounded outline-none min-h-[80px] resize-y"
                style={inputStyle}
                value={(component.props.content as string) || ''}
                onChange={(e) => handlePropChange('content', e.target.value)}
                onBlur={() => pushHistory('Updated content')}
              />
            ) : (
              <input
                className="w-full text-white text-xs px-2 py-2 rounded outline-none"
                style={inputStyle}
                value={(component.props.content as string) || ''}
                onChange={(e) => handlePropChange('content', e.target.value)}
                onBlur={() => pushHistory('Updated content')}
              />
            )}
          </PropField>
        )}

        {component.type === 'heading' && (
          <PropField label="Level">
            <select
              className="w-full text-white text-xs px-2 py-2 rounded outline-none"
              style={inputStyle}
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

        {component.type === 'image' && (
          <>
            <PropField label="Source URL">
              <input
                className="w-full text-white text-xs px-2 py-2 rounded outline-none"
                style={inputStyle}
                value={(component.props.src as string) || ''}
                onChange={(e) => handlePropChange('src', e.target.value)}
                onBlur={() => pushHistory('Updated image source')}
                placeholder="https://..."
              />
            </PropField>
            <PropField label="Alt Text">
              <input
                className="w-full text-white text-xs px-2 py-2 rounded outline-none"
                style={inputStyle}
                value={(component.props.alt as string) || ''}
                onChange={(e) => handlePropChange('alt', e.target.value)}
                onBlur={() => pushHistory('Updated alt text')}
              />
            </PropField>
          </>
        )}

        {component.type === 'avatar' && (
          <>
            <PropField label="Source URL">
              <input
                className="w-full text-white text-xs px-2 py-2 rounded outline-none"
                style={inputStyle}
                value={(component.props.src as string) || ''}
                onChange={(e) => handlePropChange('src', e.target.value)}
                onBlur={() => pushHistory('Updated avatar source')}
              />
            </PropField>
          </>
        )}

        {component.type === 'link' && (
          <>
            <PropField label="URL">
              <input
                className="w-full text-white text-xs px-2 py-2 rounded outline-none"
                style={inputStyle}
                value={(component.props.href as string) || ''}
                onChange={(e) => handlePropChange('href', e.target.value)}
                onBlur={() => pushHistory('Updated link URL')}
              />
            </PropField>
            <PropField label="Target">
              <select
                className="w-full text-white text-xs px-2 py-2 rounded outline-none"
                style={inputStyle}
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

        {(component.type === 'input' || component.type === 'textarea') && (
          <>
            <PropField label="Placeholder">
              <input
                className="w-full text-white text-xs px-2 py-2 rounded outline-none"
                style={inputStyle}
                value={(component.props.placeholder as string) || ''}
                onChange={(e) => handlePropChange('placeholder', e.target.value)}
                onBlur={() => pushHistory('Updated placeholder')}
              />
            </PropField>
            <PropField label="Name">
              <input
                className="w-full text-white text-xs px-2 py-2 rounded outline-none"
                style={inputStyle}
                value={(component.props.name as string) || ''}
                onChange={(e) => handlePropChange('name', e.target.value)}
                onBlur={() => pushHistory('Updated name')}
              />
            </PropField>
            {component.type === 'input' && (
              <PropField label="Type">
                <select
                  className="w-full text-white text-xs px-2 py-2 rounded outline-none"
                  style={inputStyle}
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

        {component.type === 'video' && (
          <PropField label="Source URL">
            <input
              className="w-full text-white text-xs px-2 py-2 rounded outline-none"
              style={inputStyle}
              value={(component.props.src as string) || ''}
              onChange={(e) => handlePropChange('src', e.target.value)}
              onBlur={() => pushHistory('Updated video source')}
            />
          </PropField>
        )}

        {component.type === 'list' && (
          <PropField label="Items">
            <textarea
              className="w-full text-white text-xs px-2 py-2 rounded outline-none min-h-[80px] resize-y"
              style={inputStyle}
              value={((component.props.items as string[]) || []).join('\n')}
              onChange={(e) => handlePropChange('items', e.target.value.split('\n'))}
              onBlur={() => pushHistory('Updated list items')}
              placeholder="One item per line"
            />
          </PropField>
        )}

        {component.type === 'select' && (
          <PropField label="Options">
            <textarea
              className="w-full text-white text-xs px-2 py-2 rounded outline-none min-h-[80px] resize-y"
              style={inputStyle}
              value={((component.props.options as string[]) || []).join('\n')}
              onChange={(e) => handlePropChange('options', e.target.value.split('\n'))}
              onBlur={() => pushHistory('Updated options')}
              placeholder="One option per line"
            />
          </PropField>
        )}

        {component.type === 'custom-html' && (
          <PropField label="HTML">
            <textarea
              className="w-full text-white text-xs px-2 py-2 rounded outline-none min-h-[120px] resize-y font-mono"
              style={inputStyle}
              value={(component.props.html as string) || ''}
              onChange={(e) => handlePropChange('html', e.target.value)}
              onBlur={() => pushHistory('Updated HTML')}
            />
          </PropField>
        )}

        {component.type === 'code' && (
          <PropField label="Language">
            <select
              className="w-full text-white text-xs px-2 py-2 rounded outline-none"
              style={inputStyle}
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

        <PropField label="ID">
          <input
            className="w-full text-xs px-2 py-2 rounded outline-none cursor-text"
            style={{ ...inputStyle, color: 'var(--color-text-tertiary)' }}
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
    <label className="text-xs mb-1 block" style={{ color: 'var(--color-text-secondary)' }}>{label}</label>
    {children}
  </div>
);
