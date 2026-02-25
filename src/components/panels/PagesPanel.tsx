import React, { useState } from 'react';
import { useEditorStore } from '../../store/editorStore';
import { useTranslation } from '../../i18n';
import { FiPlus, FiTrash2, FiFile, FiEdit2, FiCheck, FiX } from 'react-icons/fi';
import { ConfirmDialog } from '../modals/ConfirmDialog';

export const PagesPanel: React.FC = () => {
  const t = useTranslation();
  const { project, currentPageId, setCurrentPage, addPage, removePage, renamePage } = useEditorStore();
  const [showAddForm, setShowAddForm] = useState(false);
  const [newPageName, setNewPageName] = useState('');
  const [newPagePath, setNewPagePath] = useState('');
  const [editingPageId, setEditingPageId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [deletePageId, setDeletePageId] = useState<string | null>(null);

  const handleAddPage = () => {
    if (newPageName.trim()) {
      const path = newPagePath.trim() || `/${newPageName.toLowerCase().replace(/\s+/g, '-')}`;
      addPage(newPageName.trim(), path);
      setNewPageName('');
      setNewPagePath('');
      setShowAddForm(false);
    }
  };

  const handleRename = (pageId: string) => {
    if (editName.trim()) {
      renamePage(pageId, editName.trim());
    }
    setEditingPageId(null);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-3 flex items-center justify-between" style={{ borderBottom: '1px solid var(--color-border-default)' }}>
        <h3 className="section-header">{t.pagesPanel.title}</h3>
        <button
          className="p-1.5 hover:text-white rounded-lg"
          style={{ color: 'var(--color-text-secondary)' }}
          onClick={() => setShowAddForm(!showAddForm)}
          title={t.pagesPanel.addPage}
        >
          <FiPlus size={16} />
        </button>
      </div>

      {showAddForm && (
        <div className="p-3 space-y-2" style={{ borderBottom: '1px solid var(--color-border-default)' }}>
          <input
            className="w-full text-white text-sm px-3 py-2.5 rounded-lg outline-none border border-transparent focus:border-blue-500"
            style={{ backgroundColor: 'var(--color-surface-3)' }}
            placeholder={t.pagesPanel.pageName}
            value={newPageName}
            onChange={(e) => setNewPageName(e.target.value)}
            autoFocus
            onKeyDown={(e) => e.key === 'Enter' && handleAddPage()}
          />
          <input
            className="w-full text-white text-sm px-3 py-2.5 rounded-lg outline-none border border-transparent focus:border-blue-500"
            style={{ backgroundColor: 'var(--color-surface-3)' }}
            placeholder={t.pagesPanel.pagePath}
            value={newPagePath}
            onChange={(e) => setNewPagePath(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddPage()}
            dir="ltr"
          />
          <div className="flex gap-2">
            <button
              className="flex-1 text-white text-sm py-2 rounded-lg font-bold"
              style={{ backgroundColor: 'var(--color-accent)' }}
              onClick={handleAddPage}
            >
              {t.pagesPanel.add}
            </button>
            <button
              className="flex-1 text-sm py-2 rounded-lg"
              style={{ backgroundColor: 'var(--color-surface-3)', color: 'var(--color-text-secondary)' }}
              onClick={() => setShowAddForm(false)}
            >
              {t.pagesPanel.cancel}
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto py-1">
        {project.pages.map((page) => (
          <div
            key={page.id}
            className={`flex items-center gap-2 px-3 py-2.5 cursor-pointer group transition-colors ${
              currentPageId === page.id
                ? 'border-r-2'
                : ''
            }`}
            style={{
              backgroundColor: currentPageId === page.id ? 'var(--color-accent-subtle)' : undefined,
              borderColor: currentPageId === page.id ? 'var(--color-accent)' : undefined,
            }}
            onClick={() => setCurrentPage(page.id)}
            onMouseEnter={(e) => { if (currentPageId !== page.id) e.currentTarget.style.backgroundColor = 'var(--color-surface-3)'; }}
            onMouseLeave={(e) => { if (currentPageId !== page.id) e.currentTarget.style.backgroundColor = ''; }}
          >
            <FiFile size={16} style={{ color: currentPageId === page.id ? 'var(--color-accent-hover)' : 'var(--color-text-tertiary)' }} />

            {editingPageId === page.id ? (
              <div className="flex items-center gap-1 flex-1">
                <input
                  className="flex-1 text-white text-sm px-2 py-1 rounded outline-none"
                  style={{ backgroundColor: 'var(--color-surface-3)', border: '1px solid var(--color-accent)' }}
                  value={editName}
                  autoFocus
                  onChange={(e) => setEditName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleRename(page.id);
                    if (e.key === 'Escape') setEditingPageId(null);
                  }}
                />
                <button className="text-green-400 p-1" onClick={() => handleRename(page.id)}>
                  <FiCheck size={14} />
                </button>
                <button className="text-red-400 p-1" onClick={() => setEditingPageId(null)}>
                  <FiX size={14} />
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 min-w-0">
                  <div className={`text-sm truncate ${currentPageId === page.id ? 'text-white' : ''}`} style={{ color: currentPageId === page.id ? undefined : 'var(--color-text-secondary)' }}>
                    {page.name}
                  </div>
                  <div className="text-xs truncate" style={{ color: 'var(--color-text-tertiary)' }} dir="ltr">{page.path}</div>
                </div>

                <div className="hidden group-hover:flex items-center gap-1">
                  <button
                    className="p-1 hover:text-white"
                    style={{ color: 'var(--color-text-tertiary)' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingPageId(page.id);
                      setEditName(page.name);
                    }}
                    title={t.pagesPanel.rename}
                  >
                    <FiEdit2 size={13} />
                  </button>
                  {project.pages.length > 1 && (
                    <button
                      className="p-1 hover:text-red-400"
                      style={{ color: 'var(--color-text-tertiary)' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeletePageId(page.id);
                      }}
                      title={t.pagesPanel.delete}
                    >
                      <FiTrash2 size={13} />
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      <ConfirmDialog
        isOpen={deletePageId !== null}
        title={t.confirm.deletePage}
        message={`${t.pagesPanel.confirmDelete} "${project.pages.find((p) => p.id === deletePageId)?.name ?? ''}"؟ ${t.pagesPanel.allComponentsLost}`}
        onConfirm={() => {
          if (deletePageId) removePage(deletePageId);
          setDeletePageId(null);
        }}
        onCancel={() => setDeletePageId(null)}
      />
    </div>
  );
};
