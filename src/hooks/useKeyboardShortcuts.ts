import { useEffect } from 'react';
import { useEditorStore } from '../store/editorStore';
import { CONTAINER_TYPES } from '../utils/constants';

export function useKeyboardShortcuts() {
  const {
    selectedComponentId,
    removeComponent,
    duplicateComponent,
    copyComponent,
    pasteComponent,
    undo,
    redo,
    toggleCodeEditor,
    toggleAIPanel,
    selectComponent,
    toggleGrid,
    toggleOutlines,
    setZoom,
    zoom,
    getSelectedComponent,
  } = useEditorStore();

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;

      // Don't fire shortcuts when typing in inputs (except for ctrl/cmd combos)
      if (isInput && !e.ctrlKey && !e.metaKey) return;

      const mod = e.metaKey || e.ctrlKey;

      // Delete selected component
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedComponentId && !isInput) {
        e.preventDefault();
        const comp = getSelectedComponent();
        if (comp && !comp.isLocked) {
          removeComponent(selectedComponentId);
        }
      }

      // Undo
      if (mod && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      }

      // Redo
      if (mod && e.key === 'z' && e.shiftKey) {
        e.preventDefault();
        redo();
      }

      // Copy
      if (mod && e.key === 'c' && selectedComponentId && !isInput) {
        e.preventDefault();
        copyComponent(selectedComponentId);
      }

      // Paste
      if (mod && e.key === 'v' && !isInput) {
        e.preventDefault();
        const sel = getSelectedComponent();
        const isContainer = sel && CONTAINER_TYPES.includes(sel.type as any);
        pasteComponent(isContainer ? selectedComponentId : sel?.parentId ?? null);
      }

      // Duplicate
      if (mod && e.key === 'd' && selectedComponentId) {
        e.preventDefault();
        duplicateComponent(selectedComponentId);
      }

      // Deselect
      if (e.key === 'Escape') {
        selectComponent(null);
      }

      // Toggle code editor
      if (mod && e.key === 'e') {
        e.preventDefault();
        toggleCodeEditor();
      }

      // Toggle AI panel
      if (mod && e.key === 'i') {
        e.preventDefault();
        toggleAIPanel();
      }

      // Toggle grid
      if (mod && e.key === "'") {
        e.preventDefault();
        toggleGrid();
      }

      // Toggle outlines
      if (mod && e.key === '\\') {
        e.preventDefault();
        toggleOutlines();
      }

      // Zoom in
      if (mod && (e.key === '=' || e.key === '+')) {
        e.preventDefault();
        setZoom(zoom + 10);
      }

      // Zoom out
      if (mod && e.key === '-') {
        e.preventDefault();
        setZoom(zoom - 10);
      }

      // Zoom reset
      if (mod && e.key === '0') {
        e.preventDefault();
        setZoom(100);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    selectedComponentId, removeComponent, duplicateComponent, copyComponent, pasteComponent,
    undo, redo, toggleCodeEditor, toggleAIPanel, selectComponent, toggleGrid, toggleOutlines,
    setZoom, zoom, getSelectedComponent,
  ]);
}
