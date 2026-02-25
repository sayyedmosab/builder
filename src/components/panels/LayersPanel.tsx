import React, { useState } from 'react';
import { useEditorStore } from '../../store/editorStore';
import { useTranslation } from '../../i18n';
import type { EditorComponent } from '../../types/editor';
import {
  FiChevronRight, FiChevronDown, FiEye, FiEyeOff, FiLock,
  FiUnlock, FiTrash2, FiCopy, FiMoreVertical,
} from 'react-icons/fi';
import { ConfirmDialog } from '../modals/ConfirmDialog';
import { CONTAINER_TYPES } from '../../utils/constants';

export const LayersPanel: React.FC = () => {
  const t = useTranslation();
  const { getCurrentPage } = useEditorStore();
  const page = getCurrentPage();

  return (
    <div className="flex flex-col h-full">
      <div className="p-3" style={{ borderBottom: '1px solid var(--color-border-default)' }}>
        <h3 className="section-header">{t.layers.title}</h3>
      </div>
      <div className="flex-1 overflow-y-auto">
        {page.components.length === 0 ? (
          <div className="text-center text-sm py-8 px-4" style={{ color: 'var(--color-text-tertiary)' }}>
            {t.layers.noComponents}
          </div>
        ) : (
          <div className="py-1">
            {page.components.map((comp) => (
              <LayerItem key={comp.id} component={comp} depth={0} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const LayerItem: React.FC<{ component: EditorComponent; depth: number }> = ({
  component,
  depth,
}) => {
  const t = useTranslation();
  const {
    selectedComponentId, selectComponent, hoverComponent,
    removeComponent, duplicateComponent, toggleComponentLock,
    toggleComponentVisibility,
  } = useEditorStore();

  const [expanded, setExpanded] = useState(true);
  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [dragOver, setDragOver] = useState<'above' | 'below' | 'inside' | null>(null);

  const isSelected = selectedComponentId === component.id;
  const hasChildren = component.children.length > 0;

  return (
    <div>
      {dragOver === 'above' && <div className="h-0.5 mx-2" style={{ backgroundColor: 'var(--color-accent)' }} />}
      <div
        className={`flex items-center gap-1.5 px-2 py-1.5 cursor-pointer group transition-colors ${
          isSelected
            ? 'border-r-2'
            : ''
        }`}
        style={{
          paddingRight: `${depth * 16 + 8}px`,
          backgroundColor: isSelected ? 'var(--color-accent-subtle)' : undefined,
          borderColor: isSelected ? 'var(--color-accent)' : undefined,
        }}
        onClick={() => selectComponent(component.id)}
        onMouseEnter={(e) => { hoverComponent(component.id); if (!isSelected) e.currentTarget.style.backgroundColor = 'var(--color-surface-3)'; }}
        onMouseLeave={(e) => { hoverComponent(null); if (!isSelected) e.currentTarget.style.backgroundColor = ''; }}
        draggable
        onDragStart={(e) => {
          e.stopPropagation();
          e.dataTransfer.setData('component-id', component.id);
          e.dataTransfer.effectAllowed = 'move';
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          const rect = e.currentTarget.getBoundingClientRect();
          const y = e.clientY - rect.top;
          const height = rect.height;
          const containerTypes: readonly string[] = CONTAINER_TYPES;
          if (y < height * 0.25) {
            setDragOver('above');
          } else if (y > height * 0.75) {
            setDragOver('below');
          } else if (containerTypes.includes(component.type)) {
            setDragOver('inside');
          } else {
            setDragOver('below');
          }
          e.dataTransfer.dropEffect = 'move';
        }}
        onDragLeave={() => setDragOver(null)}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          const draggedId = e.dataTransfer.getData('component-id');
          if (!draggedId || draggedId === component.id) { setDragOver(null); return; }

          const { moveComponent, getCurrentPage, getComponentById } = useEditorStore.getState();
          const page = getCurrentPage();

          const parent = component.parentId ? getComponentById(component.parentId) : null;
          const parentComps = parent ? parent.children : page.components;
          const idx = parentComps.findIndex((c) => c.id === component.id);

          if (dragOver === 'above') {
            moveComponent(draggedId, component.parentId, idx);
          } else if (dragOver === 'below') {
            moveComponent(draggedId, component.parentId, idx + 1);
          } else if (dragOver === 'inside') {
            moveComponent(draggedId, component.id, component.children.length);
          }
          setDragOver(null);
        }}
      >
        <button
          className={`p-0.5 ${hasChildren ? '' : 'text-transparent'}`}
          style={{ color: hasChildren ? 'var(--color-text-secondary)' : undefined }}
          onClick={(e) => {
            e.stopPropagation();
            if (hasChildren) setExpanded(!expanded);
          }}
        >
          {expanded ? <FiChevronDown size={14} /> : <FiChevronRight size={14} />}
        </button>

        <span
          className={`text-sm flex-1 truncate ${
            component.isHidden ? 'italic' : isSelected ? 'text-white' : ''
          }`}
          style={{ color: component.isHidden ? 'var(--color-text-tertiary)' : isSelected ? undefined : 'var(--color-text-secondary)' }}
        >
          {component.label}
          <span className="mr-1.5" style={{ color: 'var(--color-text-tertiary)' }} dir="ltr"> ({component.type})</span>
        </span>

        <div className="hidden group-hover:flex items-center gap-1">
          <button
            className="p-1 hover:text-white"
            style={{ color: 'var(--color-text-tertiary)' }}
            onClick={(e) => {
              e.stopPropagation();
              toggleComponentVisibility(component.id);
            }}
            title={component.isHidden ? t.layers.show : t.layers.hide}
          >
            {component.isHidden ? <FiEyeOff size={13} /> : <FiEye size={13} />}
          </button>
          <button
            className="p-1 hover:text-white"
            style={{ color: 'var(--color-text-tertiary)' }}
            onClick={(e) => {
              e.stopPropagation();
              toggleComponentLock(component.id);
            }}
            title={component.isLocked ? t.layers.unlock : t.layers.lock}
          >
            {component.isLocked ? <FiLock size={13} /> : <FiUnlock size={13} />}
          </button>
          <div className="relative">
            <button
              className="p-1 hover:text-white"
              style={{ color: 'var(--color-text-tertiary)' }}
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
            >
              <FiMoreVertical size={13} />
            </button>
            {showMenu && (
              <div className="absolute left-0 top-6 rounded-lg shadow-xl py-1 z-50 min-w-[130px]" style={{ backgroundColor: 'var(--color-surface-3)', border: '1px solid var(--color-border-strong)' }}>
                <MenuButton
                  icon={<FiCopy size={14} />}
                  label={t.layers.duplicate}
                  onClick={() => {
                    duplicateComponent(component.id);
                    setShowMenu(false);
                  }}
                />
                <MenuButton
                  icon={<FiTrash2 size={14} />}
                  label={t.layers.delete}
                  onClick={() => {
                    setShowDeleteConfirm(true);
                    setShowMenu(false);
                  }}
                  danger
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {dragOver === 'inside' && <div className="h-0.5 bg-green-500 mx-2 mr-6" />}
      {dragOver === 'below' && !hasChildren && <div className="h-0.5 mx-2" style={{ backgroundColor: 'var(--color-accent)' }} />}

      {expanded && hasChildren && (
        <div>
          {component.children.map((child) => (
            <LayerItem key={child.id} component={child} depth={depth + 1} />
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title={t.confirm.deleteComponent}
        message={`هل أنت متأكد من حذف "${component.label}"؟ ${component.children.length > 0 ? `سيتم أيضاً حذف ${component.children.length} عنصر فرعي.` : ''}`}
        onConfirm={() => {
          removeComponent(component.id);
          setShowDeleteConfirm(false);
        }}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </div>
  );
};

const MenuButton: React.FC<{
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}> = ({ icon, label, onClick, danger }) => (
  <button
    className={`w-full flex items-center gap-2 px-3 py-2 text-sm transition-colors ${
      danger
        ? 'text-red-400 hover:bg-red-500/20'
        : 'hover:text-white'
    }`}
    style={{ color: danger ? undefined : 'var(--color-text-secondary)' }}
    onClick={onClick}
  >
    {icon}
    {label}
  </button>
);
