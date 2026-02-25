import React, { useState, useCallback } from 'react';
import { useEditorStore } from '../../store/editorStore';
// ComponentStyle type used implicitly via editor store
import { HexColorPicker } from 'react-colorful';
import {
  FiChevronDown, FiChevronRight, FiAlignLeft, FiAlignCenter,
  FiAlignRight, FiAlignJustify,
} from 'react-icons/fi';

export const StyleEditor: React.FC = () => {
  const { selectedComponentId, getSelectedComponent, updateComponentStyles, pushHistory } = useEditorStore();
  const component = getSelectedComponent();

  const handleStyleChange = useCallback(
    (key: string, value: string) => {
      if (!selectedComponentId) return;
      updateComponentStyles(selectedComponentId, { [key]: value });
    },
    [selectedComponentId, updateComponentStyles]
  );

  const handleStyleBlur = useCallback(() => {
    pushHistory('Updated styles');
  }, [pushHistory]);

  if (!component) {
    return (
      <div className="flex items-center justify-center h-full text-sm p-4 text-center" style={{ color: 'var(--color-text-tertiary)' }}>
        Select a component to edit its styles
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <StyleSection title="Layout" defaultOpen>
        <SelectField
          label="Display"
          value={component.styles.display || ''}
          options={['block', 'flex', 'grid', 'inline', 'inline-block', 'inline-flex', 'none']}
          onChange={(v) => handleStyleChange('display', v)}
          onBlur={handleStyleBlur}
        />
        {(component.styles.display === 'flex' || component.styles.display === 'inline-flex') && (
          <>
            <SelectField
              label="Direction"
              value={component.styles.flexDirection || ''}
              options={['row', 'column', 'row-reverse', 'column-reverse']}
              onChange={(v) => handleStyleChange('flexDirection', v)}
              onBlur={handleStyleBlur}
            />
            <SelectField
              label="Justify"
              value={component.styles.justifyContent || ''}
              options={['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly']}
              onChange={(v) => handleStyleChange('justifyContent', v)}
              onBlur={handleStyleBlur}
            />
            <SelectField
              label="Align Items"
              value={component.styles.alignItems || ''}
              options={['flex-start', 'center', 'flex-end', 'stretch', 'baseline']}
              onChange={(v) => handleStyleChange('alignItems', v)}
              onBlur={handleStyleBlur}
            />
            <SelectField
              label="Wrap"
              value={component.styles.flexWrap || ''}
              options={['nowrap', 'wrap', 'wrap-reverse']}
              onChange={(v) => handleStyleChange('flexWrap', v)}
              onBlur={handleStyleBlur}
            />
            <InputField
              label="Gap"
              value={component.styles.gap || ''}
              onChange={(v) => handleStyleChange('gap', v)}
              onBlur={handleStyleBlur}
            />
          </>
        )}
        {component.styles.display === 'grid' && (
          <>
            <InputField
              label="Columns"
              value={component.styles.gridTemplateColumns || ''}
              onChange={(v) => handleStyleChange('gridTemplateColumns', v)}
              onBlur={handleStyleBlur}
            />
            <InputField
              label="Rows"
              value={component.styles.gridTemplateRows || ''}
              onChange={(v) => handleStyleChange('gridTemplateRows', v)}
              onBlur={handleStyleBlur}
            />
            <InputField
              label="Gap"
              value={component.styles.gap || ''}
              onChange={(v) => handleStyleChange('gap', v)}
              onBlur={handleStyleBlur}
            />
          </>
        )}
      </StyleSection>

      <StyleSection title="Size">
        <InputField label="Width" value={component.styles.width || ''} onChange={(v) => handleStyleChange('width', v)} onBlur={handleStyleBlur} />
        <InputField label="Height" value={component.styles.height || ''} onChange={(v) => handleStyleChange('height', v)} onBlur={handleStyleBlur} />
        <InputField label="Min Width" value={component.styles.minWidth || ''} onChange={(v) => handleStyleChange('minWidth', v)} onBlur={handleStyleBlur} />
        <InputField label="Min Height" value={component.styles.minHeight || ''} onChange={(v) => handleStyleChange('minHeight', v)} onBlur={handleStyleBlur} />
        <InputField label="Max Width" value={component.styles.maxWidth || ''} onChange={(v) => handleStyleChange('maxWidth', v)} onBlur={handleStyleBlur} />
        <InputField label="Max Height" value={component.styles.maxHeight || ''} onChange={(v) => handleStyleChange('maxHeight', v)} onBlur={handleStyleBlur} />
      </StyleSection>

      <StyleSection title="Spacing">
        <SpacingEditor
          label="Padding"
          top={component.styles.paddingTop || ''}
          right={component.styles.paddingRight || ''}
          bottom={component.styles.paddingBottom || ''}
          left={component.styles.paddingLeft || ''}
          all={component.styles.padding || ''}
          onChangeAll={(v) => handleStyleChange('padding', v)}
          onChangeTop={(v) => handleStyleChange('paddingTop', v)}
          onChangeRight={(v) => handleStyleChange('paddingRight', v)}
          onChangeBottom={(v) => handleStyleChange('paddingBottom', v)}
          onChangeLeft={(v) => handleStyleChange('paddingLeft', v)}
          onBlur={handleStyleBlur}
        />
        <SpacingEditor
          label="Margin"
          top={component.styles.marginTop || ''}
          right={component.styles.marginRight || ''}
          bottom={component.styles.marginBottom || ''}
          left={component.styles.marginLeft || ''}
          all={component.styles.margin || ''}
          onChangeAll={(v) => handleStyleChange('margin', v)}
          onChangeTop={(v) => handleStyleChange('marginTop', v)}
          onChangeRight={(v) => handleStyleChange('marginRight', v)}
          onChangeBottom={(v) => handleStyleChange('marginBottom', v)}
          onChangeLeft={(v) => handleStyleChange('marginLeft', v)}
          onBlur={handleStyleBlur}
        />
      </StyleSection>

      <StyleSection title="Typography">
        <InputField label="Font Size" value={component.styles.fontSize || ''} onChange={(v) => handleStyleChange('fontSize', v)} onBlur={handleStyleBlur} />
        <SelectField
          label="Font Weight"
          value={component.styles.fontWeight || ''}
          options={['100', '200', '300', '400', '500', '600', '700', '800', '900']}
          onChange={(v) => handleStyleChange('fontWeight', v)}
          onBlur={handleStyleBlur}
        />
        <InputField label="Font Family" value={component.styles.fontFamily || ''} onChange={(v) => handleStyleChange('fontFamily', v)} onBlur={handleStyleBlur} />
        <InputField label="Line Height" value={component.styles.lineHeight || ''} onChange={(v) => handleStyleChange('lineHeight', v)} onBlur={handleStyleBlur} />
        <InputField label="Letter Spacing" value={component.styles.letterSpacing || ''} onChange={(v) => handleStyleChange('letterSpacing', v)} onBlur={handleStyleBlur} />
        <div className="flex items-center gap-1 mb-2">
          <span className="text-xs w-20" style={{ color: 'var(--color-text-secondary)' }}>Align</span>
          <div className="flex items-center rounded overflow-hidden" style={{ backgroundColor: 'var(--color-surface-1)' }}>
            {([
              { value: 'left', icon: <FiAlignLeft size={12} /> },
              { value: 'center', icon: <FiAlignCenter size={12} /> },
              { value: 'right', icon: <FiAlignRight size={12} /> },
              { value: 'justify', icon: <FiAlignJustify size={12} /> },
            ] as const).map((opt) => (
              <button
                key={opt.value}
                className={`p-1.5 ${component.styles.textAlign === opt.value ? 'text-white' : 'hover:text-white'}`}
                style={{
                  backgroundColor: component.styles.textAlign === opt.value ? 'var(--color-accent)' : undefined,
                  color: component.styles.textAlign === opt.value ? undefined : 'var(--color-text-secondary)',
                }}
                onClick={() => {
                  handleStyleChange('textAlign', opt.value);
                  handleStyleBlur();
                }}
              >
                {opt.icon}
              </button>
            ))}
          </div>
        </div>
        <SelectField
          label="Transform"
          value={component.styles.textTransform || ''}
          options={['none', 'uppercase', 'lowercase', 'capitalize']}
          onChange={(v) => handleStyleChange('textTransform', v)}
          onBlur={handleStyleBlur}
        />
        <SelectField
          label="Decoration"
          value={component.styles.textDecoration || ''}
          options={['none', 'underline', 'overline', 'line-through']}
          onChange={(v) => handleStyleChange('textDecoration', v)}
          onBlur={handleStyleBlur}
        />
        <ColorField label="Color" value={component.styles.color || ''} onChange={(v) => handleStyleChange('color', v)} onBlur={handleStyleBlur} />
      </StyleSection>

      <StyleSection title="Background">
        <ColorField label="BG Color" value={component.styles.backgroundColor || ''} onChange={(v) => handleStyleChange('backgroundColor', v)} onBlur={handleStyleBlur} />
        <InputField label="BG Image" value={component.styles.backgroundImage || ''} onChange={(v) => handleStyleChange('backgroundImage', v)} onBlur={handleStyleBlur} />
        <SelectField
          label="BG Size"
          value={component.styles.backgroundSize || ''}
          options={['auto', 'cover', 'contain']}
          onChange={(v) => handleStyleChange('backgroundSize', v)}
          onBlur={handleStyleBlur}
        />
        <SelectField
          label="BG Position"
          value={component.styles.backgroundPosition || ''}
          options={['center', 'top', 'bottom', 'left', 'right', 'top left', 'top right', 'bottom left', 'bottom right']}
          onChange={(v) => handleStyleChange('backgroundPosition', v)}
          onBlur={handleStyleBlur}
        />
      </StyleSection>

      <StyleSection title="Border">
        <InputField label="Border" value={component.styles.border || ''} onChange={(v) => handleStyleChange('border', v)} onBlur={handleStyleBlur} placeholder="1px solid #ccc" />
        <InputField label="Radius" value={component.styles.borderRadius || ''} onChange={(v) => handleStyleChange('borderRadius', v)} onBlur={handleStyleBlur} />
        <ColorField label="Border Color" value={component.styles.borderColor || ''} onChange={(v) => handleStyleChange('borderColor', v)} onBlur={handleStyleBlur} />
      </StyleSection>

      <StyleSection title="Effects">
        <InputField label="Opacity" value={component.styles.opacity || ''} onChange={(v) => handleStyleChange('opacity', v)} onBlur={handleStyleBlur} placeholder="0-1" />
        <InputField label="Box Shadow" value={component.styles.boxShadow || ''} onChange={(v) => handleStyleChange('boxShadow', v)} onBlur={handleStyleBlur} />
        <SelectField
          label="Overflow"
          value={component.styles.overflow || ''}
          options={['visible', 'hidden', 'scroll', 'auto']}
          onChange={(v) => handleStyleChange('overflow', v)}
          onBlur={handleStyleBlur}
        />
        <SelectField
          label="Cursor"
          value={component.styles.cursor || ''}
          options={['auto', 'pointer', 'default', 'text', 'grab', 'not-allowed', 'crosshair']}
          onChange={(v) => handleStyleChange('cursor', v)}
          onBlur={handleStyleBlur}
        />
        <InputField label="Transition" value={component.styles.transition || ''} onChange={(v) => handleStyleChange('transition', v)} onBlur={handleStyleBlur} placeholder="all 0.3s ease" />
        <InputField label="Transform" value={component.styles.transform || ''} onChange={(v) => handleStyleChange('transform', v)} onBlur={handleStyleBlur} />
      </StyleSection>

      <StyleSection title="Position">
        <SelectField
          label="Position"
          value={component.styles.position || ''}
          options={['static', 'relative', 'absolute', 'fixed', 'sticky']}
          onChange={(v) => handleStyleChange('position', v)}
          onBlur={handleStyleBlur}
        />
        <InputField label="Top" value={component.styles.top || ''} onChange={(v) => handleStyleChange('top', v)} onBlur={handleStyleBlur} />
        <InputField label="Right" value={component.styles.right || ''} onChange={(v) => handleStyleChange('right', v)} onBlur={handleStyleBlur} />
        <InputField label="Bottom" value={component.styles.bottom || ''} onChange={(v) => handleStyleChange('bottom', v)} onBlur={handleStyleBlur} />
        <InputField label="Left" value={component.styles.left || ''} onChange={(v) => handleStyleChange('left', v)} onBlur={handleStyleBlur} />
        <InputField label="Z-Index" value={component.styles.zIndex || ''} onChange={(v) => handleStyleChange('zIndex', v)} onBlur={handleStyleBlur} />
      </StyleSection>
    </div>
  );
};

// Sub-components

const StyleSection: React.FC<{
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}> = ({ title, defaultOpen = false, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{ borderBottom: '1px solid var(--color-border-default)' }}>
      <button
        className="w-full flex items-center gap-2 px-3 py-2.5 text-xs font-semibold hover:text-white uppercase tracking-wider"
        style={{ color: 'var(--color-text-secondary)' }}
        onClick={() => setOpen(!open)}
      >
        {open ? <FiChevronDown size={12} /> : <FiChevronRight size={12} />}
        {title}
      </button>
      {open && <div className="px-3 pb-3">{children}</div>}
    </div>
  );
};

const InputField: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
}> = ({ label, value, onChange, onBlur, placeholder }) => (
  <div className="flex items-center gap-2 mb-2">
    <span className="text-xs w-20 shrink-0" style={{ color: 'var(--color-text-secondary)' }}>{label}</span>
    <input
      className="flex-1 text-white text-xs px-2 py-1.5 rounded outline-none"
      style={{ backgroundColor: 'var(--color-surface-1)', border: '1px solid var(--color-border-strong)' }}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
      placeholder={placeholder}
    />
  </div>
);

const SelectField: React.FC<{
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  onBlur?: () => void;
}> = ({ label, value, options, onChange, onBlur }) => (
  <div className="flex items-center gap-2 mb-2">
    <span className="text-xs w-20 shrink-0" style={{ color: 'var(--color-text-secondary)' }}>{label}</span>
    <select
      className="flex-1 text-white text-xs px-2 py-1.5 rounded outline-none"
      style={{ backgroundColor: 'var(--color-surface-1)', border: '1px solid var(--color-border-strong)' }}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
    >
      <option value="">—</option>
      {options.map((opt) => (
        <option key={opt} value={opt}>{opt}</option>
      ))}
    </select>
  </div>
);

const ColorField: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
}> = ({ label, value, onChange, onBlur }) => {
  const [showPicker, setShowPicker] = useState(false);
  return (
    <div className="flex items-center gap-2 mb-2 relative">
      <span className="text-xs w-20 shrink-0" style={{ color: 'var(--color-text-secondary)' }}>{label}</span>
      <div className="flex-1 flex items-center gap-1">
        <button
          className="w-6 h-6 rounded shrink-0"
          style={{ backgroundColor: value || 'transparent', border: '1px solid var(--color-border-strong)' }}
          onClick={() => setShowPicker(!showPicker)}
        />
        <input
          className="flex-1 text-white text-xs px-2 py-1.5 rounded outline-none"
          style={{ backgroundColor: 'var(--color-surface-1)', border: '1px solid var(--color-border-strong)' }}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          placeholder="#000000"
        />
      </div>
      {showPicker && (
        <div className="absolute right-0 top-8 z-50 p-3 rounded-lg shadow-xl" style={{ backgroundColor: 'var(--color-surface-3)', border: '1px solid var(--color-border-strong)' }}>
          <HexColorPicker color={value || '#000000'} onChange={onChange} />
          <button
            className="mt-2 w-full text-xs hover:text-white py-1"
            style={{ color: 'var(--color-text-secondary)' }}
            onClick={() => {
              setShowPicker(false);
              onBlur?.();
            }}
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
};

const SpacingEditor: React.FC<{
  label: string;
  all: string;
  top: string;
  right: string;
  bottom: string;
  left: string;
  onChangeAll: (v: string) => void;
  onChangeTop: (v: string) => void;
  onChangeRight: (v: string) => void;
  onChangeBottom: (v: string) => void;
  onChangeLeft: (v: string) => void;
  onBlur?: () => void;
}> = ({ label, all, top, right, bottom, left, onChangeAll, onChangeTop, onChangeRight, onChangeBottom, onChangeLeft, onBlur }) => {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="mb-2">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-xs w-20 shrink-0" style={{ color: 'var(--color-text-secondary)' }}>{label}</span>
        <input
          className="flex-1 text-white text-xs px-2 py-1.5 rounded outline-none"
          style={{ backgroundColor: 'var(--color-surface-1)', border: '1px solid var(--color-border-strong)' }}
          value={all}
          onChange={(e) => onChangeAll(e.target.value)}
          onBlur={onBlur}
          placeholder="e.g. 16px"
        />
        <button
          className="hover:text-white p-0.5"
          style={{ color: 'var(--color-text-tertiary)' }}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? <FiChevronDown size={12} /> : <FiChevronRight size={12} />}
        </button>
      </div>
      {expanded && (
        <div className="ml-20 pl-2 grid grid-cols-2 gap-1">
          <MiniInput label="T" value={top} onChange={onChangeTop} onBlur={onBlur} />
          <MiniInput label="R" value={right} onChange={onChangeRight} onBlur={onBlur} />
          <MiniInput label="B" value={bottom} onChange={onChangeBottom} onBlur={onBlur} />
          <MiniInput label="L" value={left} onChange={onChangeLeft} onBlur={onBlur} />
        </div>
      )}
    </div>
  );
};

const MiniInput: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
}> = ({ label, value, onChange, onBlur }) => (
  <div className="flex items-center gap-1">
    <span className="text-[10px] w-3" style={{ color: 'var(--color-text-tertiary)' }}>{label}</span>
    <input
      className="w-full text-white text-[10px] px-1.5 py-1 rounded outline-none"
      style={{ backgroundColor: 'var(--color-surface-1)', border: '1px solid var(--color-border-strong)' }}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
    />
  </div>
);
