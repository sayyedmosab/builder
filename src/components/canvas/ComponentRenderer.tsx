import React, { useState, memo } from 'react';
import DOMPurify from 'dompurify';
import type { EditorComponent } from '../../types/editor';
import { useEditorStore } from '../../store/editorStore';
import { CONTAINER_TYPES } from '../../utils/constants';

interface RendererProps {
  component: EditorComponent;
}

export const ComponentRenderer: React.FC<RendererProps> = memo(({ component }) => {
  const selectedComponentId = useEditorStore((s) => s.selectedComponentId);
  const hoveredComponentId = useEditorStore((s) => s.hoveredComponentId);
  const showOutlines = useEditorStore((s) => s.showOutlines);
  const selectComponent = useEditorStore((s) => s.selectComponent);
  const hoverComponent = useEditorStore((s) => s.hoverComponent);
  const addComponent = useEditorStore((s) => s.addComponent);

  const isSelected = selectedComponentId === component.id;
  const isHovered = hoveredComponentId === component.id;

  if (component.isHidden) return null;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!component.isLocked) {
      selectComponent(component.id);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const componentType = e.dataTransfer.getData('component-type');
    if (componentType) {
      if (CONTAINER_TYPES.includes(component.type as any)) {
        addComponent(componentType as any, component.id);
      }
    }
  };

  const outlineStyle: React.CSSProperties = {};
  if (isSelected) {
    outlineStyle.outline = '2px solid #3b82f6';
    outlineStyle.outlineOffset = '-1px';
  } else if (isHovered) {
    outlineStyle.outline = '1px dashed #60a5fa';
    outlineStyle.outlineOffset = '-1px';
  } else if (showOutlines) {
    outlineStyle.outline = '1px dashed rgba(100,116,139,0.2)';
    outlineStyle.outlineOffset = '-1px';
  }

  const wrapperProps = {
    onClick: handleClick,
    onMouseEnter: (e: React.MouseEvent) => { e.stopPropagation(); hoverComponent(component.id); },
    onMouseLeave: (e: React.MouseEvent) => { e.stopPropagation(); hoverComponent(null); },
    onDragOver: handleDragOver,
    onDrop: handleDrop,
    style: { ...component.styles, ...outlineStyle, position: 'relative' as const } as React.CSSProperties,
    'data-component-id': component.id,
  };

  const selectionLabel = isSelected ? (
    <div
      className="absolute -top-5 left-0 bg-blue-600 text-white text-[10px] px-1.5 py-0.5 rounded-t z-50 whitespace-nowrap pointer-events-none"
      style={{ position: 'absolute' }}
    >
      {component.label}
    </div>
  ) : null;

  const lockIndicator = component.isLocked ? (
    <div
      className="absolute top-1 right-1 bg-yellow-500/80 text-white p-0.5 rounded z-50 pointer-events-none"
      style={{ position: 'absolute' }}
    >
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0110 0v4" />
      </svg>
    </div>
  ) : null;

  switch (component.type) {
    case 'container':
    case 'flex':
    case 'grid':
      return (
        <div {...wrapperProps}>
          {selectionLabel}
          {lockIndicator}
          {component.children.length > 0 ? (
            component.children.map((child) => (
              <ComponentRenderer key={child.id} component={child} />
            ))
          ) : (
            <DropZone parentId={component.id} />
          )}
        </div>
      );

    case 'text':
      return (
        <span {...wrapperProps}>
          {selectionLabel}
          {lockIndicator}
          <EditableText componentId={component.id} content={(component.props.content as string) || ''} />
        </span>
      );

    case 'heading': {
      const level = (component.props.level as string) || 'h2';
      const HeadingTag = level as React.ElementType;
      return (
        <HeadingTag {...wrapperProps}>
          {selectionLabel}
          {lockIndicator}
          <EditableText componentId={component.id} content={(component.props.content as string) || ''} />
        </HeadingTag>
      );
    }

    case 'paragraph':
      return (
        <p {...wrapperProps}>
          {selectionLabel}
          {lockIndicator}
          <EditableText componentId={component.id} content={(component.props.content as string) || ''} />
        </p>
      );

    case 'button':
      return (
        <button {...wrapperProps as any} type="button">
          {selectionLabel}
          {lockIndicator}
          <EditableText componentId={component.id} content={(component.props.content as string) || ''} />
        </button>
      );

    case 'image':
      return (
        <div {...wrapperProps}>
          {selectionLabel}
          {lockIndicator}
          <img
            src={(component.props.src as string) || ''}
            alt={(component.props.alt as string) || ''}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            draggable={false}
          />
        </div>
      );

    case 'avatar':
      return (
        <div {...wrapperProps}>
          {selectionLabel}
          {lockIndicator}
          <img
            src={(component.props.src as string) || ''}
            alt={(component.props.alt as string) || ''}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            draggable={false}
          />
        </div>
      );

    case 'link':
      return (
        <a
          {...wrapperProps as any}
          href="#"
          onClick={(e: React.MouseEvent<HTMLAnchorElement>) => { e.preventDefault(); handleClick(e); }}
        >
          {selectionLabel}
          {lockIndicator}
          {(component.props.content as string) || 'Link'}
        </a>
      );

    case 'input':
      return (
        <div {...wrapperProps}>
          {selectionLabel}
          {lockIndicator}
          <input
            type={(component.props.type as string) || 'text'}
            placeholder={(component.props.placeholder as string) || ''}
            style={{ width: '100%', padding: 'inherit', border: 'inherit', borderRadius: 'inherit', fontSize: 'inherit' }}
            readOnly
          />
        </div>
      );

    case 'textarea':
      return (
        <div {...wrapperProps}>
          {selectionLabel}
          {lockIndicator}
          <textarea
            placeholder={(component.props.placeholder as string) || ''}
            rows={(component.props.rows as number) || 4}
            style={{ width: '100%', padding: 'inherit', border: 'inherit', borderRadius: 'inherit', fontSize: 'inherit', resize: 'none' }}
            readOnly
          />
        </div>
      );

    case 'select': {
      const options = (component.props.options as string[]) || [];
      return (
        <div {...wrapperProps}>
          {selectionLabel}
          {lockIndicator}
          <select style={{ width: '100%', padding: 'inherit', border: 'inherit', borderRadius: 'inherit', fontSize: 'inherit' }} disabled>
            {options.map((opt, i) => (
              <option key={i}>{opt}</option>
            ))}
          </select>
        </div>
      );
    }

    case 'video':
      return (
        <div {...wrapperProps}>
          {selectionLabel}
          {lockIndicator}
          <video
            src={(component.props.src as string) || ''}
            controls
            style={{ width: '100%', display: 'block' }}
          />
        </div>
      );

    case 'divider':
      return (
        <div {...wrapperProps}>
          {selectionLabel}
          {lockIndicator}
          <hr style={{ width: '100%', border: 'none', borderTop: `1px solid ${component.styles.backgroundColor || '#e5e7eb'}`, margin: 0 }} />
        </div>
      );

    case 'spacer':
      return (
        <div {...wrapperProps}>
          {selectionLabel}
          {lockIndicator}
          {isSelected && (
            <div className="absolute inset-0 flex items-center justify-center text-[10px] text-gray-400 pointer-events-none">
              Spacer
            </div>
          )}
        </div>
      );

    case 'badge':
      return (
        <span {...wrapperProps}>
          {selectionLabel}
          {lockIndicator}
          {(component.props.content as string) || 'Badge'}
        </span>
      );

    case 'code':
      return (
        <pre {...wrapperProps as any}>
          {selectionLabel}
          {lockIndicator}
          <code>{(component.props.content as string) || ''}</code>
        </pre>
      );

    case 'list': {
      const items = (component.props.items as string[]) || [];
      const Tag = component.props.ordered ? 'ol' : 'ul';
      return (
        <Tag {...wrapperProps as any}>
          {selectionLabel}
          {lockIndicator}
          {items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </Tag>
      );
    }

    case 'table': {
      const headers = (component.props.headers as string[]) || [];
      const rows = (component.props.rows as string[][]) || [];
      return (
        <div {...wrapperProps}>
          {selectionLabel}
          {lockIndicator}
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {headers.map((h, i) => (
                  <th key={i} style={{ padding: '10px 14px', textAlign: 'left', borderBottom: '2px solid #e5e7eb', fontSize: '13px', fontWeight: 600, color: '#374151', backgroundColor: '#f9fafb' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j} style={{ padding: '10px 14px', borderBottom: '1px solid #e5e7eb', fontSize: '13px', color: '#6b7280' }}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    case 'accordion': {
      const items = (component.props.items as { title: string; content: string }[]) || [];
      return (
        <div {...wrapperProps}>
          {selectionLabel}
          {lockIndicator}
          {items.map((item, i) => (
            <AccordionItem key={i} title={item.title} content={item.content} />
          ))}
        </div>
      );
    }

    case 'tabs': {
      const tabs = (component.props.tabs as { label: string; content: string }[]) || [];
      return (
        <div {...wrapperProps}>
          {selectionLabel}
          {lockIndicator}
          <TabsComponent tabs={tabs} />
        </div>
      );
    }

    case 'carousel': {
      const images = (component.props.images as string[]) || [];
      return (
        <div {...wrapperProps}>
          {selectionLabel}
          {lockIndicator}
          <CarouselComponent images={images} />
        </div>
      );
    }

    case 'custom-html':
      return (
        <div
          {...wrapperProps}
          dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize((component.props.html as string) || '') }}
        />
      );

    case 'icon':
      return (
        <div {...wrapperProps}>
          {selectionLabel}
          {lockIndicator}
          <svg width={(component.props.size as number) || 24} height={(component.props.size as number) || 24} viewBox="0 0 24 24" fill="currentColor" style={{ color: component.styles.color || '#6b7280' }}>
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        </div>
      );

    case 'modal':
      return (
        <div {...wrapperProps}>
          {selectionLabel}
          {lockIndicator}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid #e5e7eb' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#111827' }}>{(component.props.title as string) || 'Modal'}</h3>
            <span style={{ cursor: 'pointer', color: '#9ca3af', fontSize: '20px' }}>×</span>
          </div>
          {component.children.length > 0 ? (
            component.children.map((child) => (
              <ComponentRenderer key={child.id} component={child} />
            ))
          ) : (
            <DropZone parentId={component.id} />
          )}
        </div>
      );

    // card, hero, navbar, footer, form - container types
    default:
      return (
        <div {...wrapperProps}>
          {selectionLabel}
          {lockIndicator}
          {component.children.length > 0 ? (
            component.children.map((child) => (
              <ComponentRenderer key={child.id} component={child} />
            ))
          ) : (
            <DropZone parentId={component.id} />
          )}
        </div>
      );
  }
});

// Inline editable text
const EditableText: React.FC<{ componentId: string; content: string }> = ({ componentId, content }) => {
  const { updateComponentProps, pushHistory, selectedComponentId } = useEditorStore();
  const isSelected = selectedComponentId === componentId;
  const [isEditing, setIsEditing] = useState(false);

  // Exit edit mode when deselected
  React.useEffect(() => {
    if (!isSelected) setIsEditing(false);
  }, [isSelected]);

  const handleBlur = (e: React.FocusEvent<HTMLSpanElement>) => {
    const newContent = e.currentTarget.textContent || '';
    if (newContent !== content) {
      updateComponentProps(componentId, { content: newContent });
      pushHistory('Edited text');
    }
    setIsEditing(false);
  };

  return (
    <span
      contentEditable={isEditing}
      suppressContentEditableWarning
      onBlur={handleBlur}
      onDoubleClick={(e) => {
        e.stopPropagation();
        if (isSelected) setIsEditing(true);
      }}
      onClick={(e) => e.stopPropagation()}
      style={{ outline: 'none', cursor: isEditing ? 'text' : 'inherit' }}
    >
      {content}
    </span>
  );
};

// Drop zone placeholder
const DropZone: React.FC<{ parentId: string }> = ({ parentId }) => {
  const { addComponent } = useEditorStore();
  const [isDragOver, setIsDragOver] = useState(false);

  return (
    <div
      className={`border-2 border-dashed rounded-lg flex items-center justify-center min-h-[60px] transition-colors ${
        isDragOver ? 'border-blue-500 bg-blue-500/10' : 'border-gray-600/30'
      }`}
      onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setIsDragOver(true); }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);
        const type = e.dataTransfer.getData('component-type');
        if (type) addComponent(type as any, parentId);
      }}
    >
      <span className="text-sm text-gray-500">أفلت المكوّنات هنا</span>
    </div>
  );
};

// Accordion sub-component
const AccordionItem: React.FC<{ title: string; content: string }> = ({ title, content }) => {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ borderBottom: '1px solid #e5e7eb' }}>
      <button
        onClick={(e) => { e.stopPropagation(); setOpen(!open); }}
        style={{ width: '100%', padding: '12px 16px', textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: 500 }}
      >
        {title}
        <span style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>▼</span>
      </button>
      {open && (
        <div style={{ padding: '0 16px 12px', fontSize: '14px', color: '#6b7280' }}>{content}</div>
      )}
    </div>
  );
};

// Tabs sub-component
const TabsComponent: React.FC<{ tabs: { label: string; content: string }[] }> = ({ tabs }) => {
  const [active, setActive] = useState(0);
  return (
    <div>
      <div style={{ display: 'flex', borderBottom: '2px solid #e5e7eb' }}>
        {tabs.map((tab, i) => (
          <button
            key={i}
            onClick={(e) => { e.stopPropagation(); setActive(i); }}
            style={{
              padding: '10px 20px', border: 'none', background: 'none', cursor: 'pointer',
              borderBottom: active === i ? '2px solid #3b82f6' : '2px solid transparent',
              color: active === i ? '#3b82f6' : '#6b7280', fontWeight: active === i ? 600 : 400,
              fontSize: '14px', marginBottom: '-2px',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div style={{ padding: '16px', fontSize: '14px', color: '#374151' }}>
        {tabs[active]?.content}
      </div>
    </div>
  );
};

// Carousel sub-component
const CarouselComponent: React.FC<{ images: string[] }> = ({ images }) => {
  const [current, setCurrent] = useState(0);
  return (
    <div style={{ position: 'relative' }}>
      <img
        src={images[current] || ''}
        alt={`Slide ${current + 1}`}
        style={{ width: '100%', height: 'auto', display: 'block' }}
      />
      <div style={{ position: 'absolute', bottom: '10px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '6px' }}>
        {images.map((_, i) => (
          <button
            key={i}
            onClick={(e) => { e.stopPropagation(); setCurrent(i); }}
            style={{
              width: '8px', height: '8px', borderRadius: '50%', border: 'none', cursor: 'pointer',
              background: i === current ? '#3b82f6' : 'rgba(255,255,255,0.6)',
            }}
          />
        ))}
      </div>
      {images.length > 1 && (
        <>
          <button
            onClick={(e) => { e.stopPropagation(); setCurrent((current - 1 + images.length) % images.length); }}
            style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.5)', color: '#fff', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', fontSize: '16px' }}
          >
            ‹
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); setCurrent((current + 1) % images.length); }}
            style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.5)', color: '#fff', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', fontSize: '16px' }}
          >
            ›
          </button>
        </>
      )}
    </div>
  );
};
