import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type {
  EditorComponent,
  Page,
  Project,
  Asset,
  HistoryEntry,
  ViewportSize,
  ComponentStyle,
  LLMConfig,
  AIMessage,
  ComponentType,
} from '../types/editor';
import type { ProjectFileTree, VirtualFile } from '../types/projectFiles';
import {
  buildDefaultReactProjectFiles,
  setFile,
  removeFile,
  pageToFilePath,
  createEmptyProjectFileTree,
} from '../types/projectFiles';
import { createComponent } from '../utils/componentDefaults';
import { generateReactCode, generateAppTsx } from '../utils/codeGenerator';
import { parseJSXToComponents, canParseAsPageComponent } from '../utils/jsxParser';
import type { ImportResult } from '../utils/reactProjectImporter';

interface EditorState {
  // Project
  project: Project;
  currentPageId: string;

  // Selection
  selectedComponentId: string | null;
  hoveredComponentId: string | null;

  // UI State
  viewportSize: ViewportSize;
  zoom: number;
  showGrid: boolean;
  showOutlines: boolean;
  leftPanelTab: 'components' | 'layers' | 'pages' | 'assets';
  rightPanelTab: 'style' | 'props' | 'advanced';
  showCodeEditor: boolean;
  showAIPanel: boolean;
  isDragging: boolean;
  previewMode: boolean;
  showGitHubModal: boolean;

  // History
  history: HistoryEntry[];
  historyIndex: number;

  // AI
  llmConfig: LLMConfig;
  aiMessages: AIMessage[];
  aiLoading: boolean;

  // Clipboard
  clipboard: EditorComponent | null;

  // Virtual File System
  projectFileTree: ProjectFileTree;

  // Actions - Project
  setProjectName: (name: string) => void;
  loadProject: (project: Project) => void;
  saveProject: () => void;

  // Actions - Pages
  addPage: (name: string, path: string) => void;
  removePage: (pageId: string) => void;
  setCurrentPage: (pageId: string) => void;
  updatePageMeta: (pageId: string, meta: { title: string; description: string }) => void;
  renamePage: (pageId: string, name: string) => void;

  // Actions - Components
  addComponent: (type: ComponentType, parentId?: string | null, index?: number) => EditorComponent;
  removeComponent: (componentId: string) => void;
  selectComponent: (componentId: string | null) => void;
  hoverComponent: (componentId: string | null) => void;
  updateComponentProps: (componentId: string, props: Record<string, unknown>) => void;
  updateComponentStyles: (componentId: string, styles: ComponentStyle) => void;
  updateComponentLabel: (componentId: string, label: string) => void;
  moveComponent: (componentId: string, newParentId: string | null, index: number) => void;
  duplicateComponent: (componentId: string) => void;
  toggleComponentLock: (componentId: string) => void;
  toggleComponentVisibility: (componentId: string) => void;
  copyComponent: (componentId: string) => void;
  pasteComponent: (parentId: string | null) => void;

  // Actions - UI
  setViewportSize: (size: ViewportSize) => void;
  setZoom: (zoom: number) => void;
  toggleGrid: () => void;
  toggleOutlines: () => void;
  setLeftPanelTab: (tab: 'components' | 'layers' | 'pages' | 'assets') => void;
  setRightPanelTab: (tab: 'style' | 'props' | 'advanced') => void;
  toggleCodeEditor: () => void;
  toggleAIPanel: () => void;
  setIsDragging: (dragging: boolean) => void;
  togglePreviewMode: () => void;
  toggleGitHubModal: () => void;

  // Actions - History
  undo: () => void;
  redo: () => void;
  pushHistory: (description: string) => void;

  // Actions - Assets
  addAsset: (asset: Omit<Asset, 'id'>) => void;
  removeAsset: (assetId: string) => void;

  // Actions - AI
  setLLMConfig: (config: Partial<LLMConfig>) => void;
  addAIMessage: (message: AIMessage) => void;
  setAILoading: (loading: boolean) => void;
  clearAIMessages: () => void;

  // Actions - Import
  importReactProject: (result: ImportResult) => void;

  // Actions - Global Styles
  setGlobalStyles: (css: string) => void;

  // Actions - Code Sync
  updatePageFromCode: (pageId: string, code: string) => boolean;
  updateCurrentPageFromCode: (code: string) => boolean;

  // Actions - Virtual File System
  initProjectFileTree: () => void;
  setProjectFile: (path: string, content: string, language: VirtualFile['language'], isGenerated?: boolean) => void;
  removeProjectFile: (path: string) => void;
  getProjectFile: (path: string) => VirtualFile | undefined;
  getProjectFiles: () => ProjectFileTree;
  syncPageToFileTree: (pageId: string) => void;
  syncAllPagesToFileTree: () => void;

  // Helpers
  getCurrentPage: () => Page;
  getComponentById: (id: string) => EditorComponent | null;
  getSelectedComponent: () => EditorComponent | null;
}

const defaultPage: Page = {
  id: uuidv4(),
  name: 'Home',
  path: '/',
  components: [],
  meta: { title: 'Home', description: '' },
};

const defaultProject: Project = {
  id: uuidv4(),
  name: 'My Project',
  pages: [defaultPage],
  globalStyles: `/* Global Styles */
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, sans-serif;
}
`,
  assets: [],
  settings: {
    primaryColor: '#3b82f6',
    secondaryColor: '#10b981',
    fontFamily: 'Inter, system-ui, sans-serif',
    breakpoints: { mobile: 375, tablet: 768, desktop: 1280 },
  },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

function findComponentById(
  components: EditorComponent[],
  id: string
): EditorComponent | null {
  for (const comp of components) {
    if (comp.id === id) return comp;
    const found = findComponentById(comp.children, id);
    if (found) return found;
  }
  return null;
}

function removeComponentFromTree(
  components: EditorComponent[],
  id: string
): EditorComponent[] {
  return components
    .filter((c) => c.id !== id)
    .map((c) => ({
      ...c,
      children: removeComponentFromTree(c.children, id),
    }));
}

function updateComponentInTree(
  components: EditorComponent[],
  id: string,
  updater: (comp: EditorComponent) => EditorComponent
): EditorComponent[] {
  return components.map((c) => {
    if (c.id === id) return updater(c);
    return { ...c, children: updateComponentInTree(c.children, id, updater) };
  });
}

function insertComponentInTree(
  components: EditorComponent[],
  parentId: string | null,
  component: EditorComponent,
  index: number
): EditorComponent[] {
  if (parentId === null) {
    const newComponents = [...components];
    newComponents.splice(index, 0, component);
    return newComponents;
  }
  return components.map((c) => {
    if (c.id === parentId) {
      const newChildren = [...c.children];
      newChildren.splice(index, 0, { ...component, parentId });
      return { ...c, children: newChildren };
    }
    return { ...c, children: insertComponentInTree(c.children, parentId, component, index) };
  });
}

function deepCloneComponent(comp: EditorComponent, newParentId: string | null): EditorComponent {
  const newId = uuidv4();
  return {
    ...comp,
    id: newId,
    parentId: newParentId,
    children: comp.children.map((c) => deepCloneComponent(c, newId)),
  };
}

export const useEditorStore = create<EditorState>((set, get) => ({
  // Initial State
  project: defaultProject,
  currentPageId: defaultPage.id,
  selectedComponentId: null,
  hoveredComponentId: null,
  viewportSize: 'desktop',
  zoom: 100,
  showGrid: false,
  showOutlines: true,
  leftPanelTab: 'components',
  rightPanelTab: 'style',
  showCodeEditor: false,
  showAIPanel: false,
  isDragging: false,
  previewMode: false,
  showGitHubModal: false,
  history: [],
  historyIndex: -1,
  llmConfig: {
    provider: 'anthropic',
    authMethod: 'apiKey',
    apiKey: '',
    model: 'claude-sonnet-4-20250514',
    baseUrl: '',
  },
  aiMessages: [],
  aiLoading: false,
  clipboard: null,
  projectFileTree: createEmptyProjectFileTree(),

  // Project actions
  setProjectName: (name) =>
    set((state) => ({
      project: { ...state.project, name, updatedAt: new Date().toISOString() },
    })),

  loadProject: (project) =>
    set({
      project,
      currentPageId: project.pages[0]?.id ?? '',
      selectedComponentId: null,
      history: [],
      historyIndex: -1,
    }),

  saveProject: () => {
    const { project } = get();
    const updated = { ...project, updatedAt: new Date().toISOString() };
    localStorage.setItem(`project-${project.id}`, JSON.stringify(updated));
    set({ project: updated });
  },

  // Page actions
  addPage: (name, path) => {
    const newPage: Page = {
      id: uuidv4(),
      name,
      path,
      components: [],
      meta: { title: name, description: '' },
    };
    set((state) => ({
      project: { ...state.project, pages: [...state.project.pages, newPage] },
      currentPageId: newPage.id,
    }));
    get().pushHistory(`Added page: ${name}`);
  },

  removePage: (pageId) => {
    const { project, currentPageId } = get();
    if (project.pages.length <= 1) return;
    const newPages = project.pages.filter((p) => p.id !== pageId);
    set({
      project: { ...project, pages: newPages },
      currentPageId: currentPageId === pageId ? newPages[0].id : currentPageId,
    });
    get().pushHistory('Removed page');
  },

  setCurrentPage: (pageId) => set({ currentPageId: pageId, selectedComponentId: null }),

  updatePageMeta: (pageId, meta) =>
    set((state) => ({
      project: {
        ...state.project,
        pages: state.project.pages.map((p) => (p.id === pageId ? { ...p, meta } : p)),
      },
    })),

  renamePage: (pageId, name) =>
    set((state) => ({
      project: {
        ...state.project,
        pages: state.project.pages.map((p) => (p.id === pageId ? { ...p, name } : p)),
      },
    })),

  // Component actions
  addComponent: (type, parentId = null, index) => {
    const comp = createComponent(type, {}, {}, parentId);
    const { currentPageId, project } = get();
    const page = project.pages.find((p) => p.id === currentPageId)!;
    const idx = index ?? (parentId === null ? page.components.length : (findComponentById(page.components, parentId)?.children.length ?? 0));
    const newComponents = insertComponentInTree(page.components, parentId, comp, idx);

    set({
      project: {
        ...project,
        pages: project.pages.map((p) =>
          p.id === currentPageId ? { ...p, components: newComponents } : p
        ),
      },
      selectedComponentId: comp.id,
    });
    get().pushHistory(`Added ${comp.label}`);
    return comp;
  },

  removeComponent: (componentId) => {
    const { currentPageId, project, selectedComponentId } = get();
    const page = project.pages.find((p) => p.id === currentPageId)!;
    const newComponents = removeComponentFromTree(page.components, componentId);

    set({
      project: {
        ...project,
        pages: project.pages.map((p) =>
          p.id === currentPageId ? { ...p, components: newComponents } : p
        ),
      },
      selectedComponentId: selectedComponentId === componentId ? null : selectedComponentId,
    });
    get().pushHistory('Removed component');
  },

  selectComponent: (componentId) => set({ selectedComponentId: componentId }),

  hoverComponent: (componentId) => set({ hoveredComponentId: componentId }),

  updateComponentProps: (componentId, props) => {
    const { currentPageId, project } = get();
    const page = project.pages.find((p) => p.id === currentPageId)!;
    const newComponents = updateComponentInTree(page.components, componentId, (c) => ({
      ...c,
      props: { ...c.props, ...props },
    }));

    set({
      project: {
        ...project,
        pages: project.pages.map((p) =>
          p.id === currentPageId ? { ...p, components: newComponents } : p
        ),
      },
    });
  },

  updateComponentStyles: (componentId, styles) => {
    const { currentPageId, project } = get();
    const page = project.pages.find((p) => p.id === currentPageId)!;
    const newComponents = updateComponentInTree(page.components, componentId, (c) => ({
      ...c,
      styles: { ...c.styles, ...styles },
    }));

    set({
      project: {
        ...project,
        pages: project.pages.map((p) =>
          p.id === currentPageId ? { ...p, components: newComponents } : p
        ),
      },
    });
  },

  updateComponentLabel: (componentId, label) => {
    const { currentPageId, project } = get();
    const page = project.pages.find((p) => p.id === currentPageId)!;
    const newComponents = updateComponentInTree(page.components, componentId, (c) => ({
      ...c,
      label,
    }));

    set({
      project: {
        ...project,
        pages: project.pages.map((p) =>
          p.id === currentPageId ? { ...p, components: newComponents } : p
        ),
      },
    });
  },

  moveComponent: (componentId, newParentId, index) => {
    const { currentPageId, project } = get();
    const page = project.pages.find((p) => p.id === currentPageId)!;
    const comp = findComponentById(page.components, componentId);
    if (!comp) return;

    let newComponents = removeComponentFromTree(page.components, componentId);
    newComponents = insertComponentInTree(newComponents, newParentId, { ...comp, parentId: newParentId }, index);

    set({
      project: {
        ...project,
        pages: project.pages.map((p) =>
          p.id === currentPageId ? { ...p, components: newComponents } : p
        ),
      },
    });
    get().pushHistory('Moved component');
  },

  duplicateComponent: (componentId) => {
    const { currentPageId, project } = get();
    const page = project.pages.find((p) => p.id === currentPageId)!;
    const comp = findComponentById(page.components, componentId);
    if (!comp) return;

    const clone = deepCloneComponent(comp, comp.parentId);
    clone.label = `${comp.label} (Copy)`;

    const parent = comp.parentId ? findComponentById(page.components, comp.parentId) : null;
    const siblings = parent ? parent.children : page.components;
    const currentIndex = siblings.findIndex((c) => c.id === componentId);
    const newComponents = insertComponentInTree(page.components, comp.parentId, clone, currentIndex + 1);

    set({
      project: {
        ...project,
        pages: project.pages.map((p) =>
          p.id === currentPageId ? { ...p, components: newComponents } : p
        ),
      },
      selectedComponentId: clone.id,
    });
    get().pushHistory('Duplicated component');
  },

  toggleComponentLock: (componentId) => {
    const { currentPageId, project } = get();
    const page = project.pages.find((p) => p.id === currentPageId)!;
    const newComponents = updateComponentInTree(page.components, componentId, (c) => ({
      ...c,
      isLocked: !c.isLocked,
    }));

    set({
      project: {
        ...project,
        pages: project.pages.map((p) =>
          p.id === currentPageId ? { ...p, components: newComponents } : p
        ),
      },
    });
  },

  toggleComponentVisibility: (componentId) => {
    const { currentPageId, project } = get();
    const page = project.pages.find((p) => p.id === currentPageId)!;
    const newComponents = updateComponentInTree(page.components, componentId, (c) => ({
      ...c,
      isHidden: !c.isHidden,
    }));

    set({
      project: {
        ...project,
        pages: project.pages.map((p) =>
          p.id === currentPageId ? { ...p, components: newComponents } : p
        ),
      },
    });
  },

  copyComponent: (componentId) => {
    const page = get().getCurrentPage();
    const comp = findComponentById(page.components, componentId);
    if (comp) set({ clipboard: deepCloneComponent(comp, null) });
  },

  pasteComponent: (parentId) => {
    const { clipboard, currentPageId, project } = get();
    if (!clipboard) return;

    const clone = deepCloneComponent(clipboard, parentId);
    const page = project.pages.find((p) => p.id === currentPageId)!;
    const parent = parentId ? findComponentById(page.components, parentId) : null;
    const idx = parent ? parent.children.length : page.components.length;
    const newComponents = insertComponentInTree(page.components, parentId, clone, idx);

    set({
      project: {
        ...project,
        pages: project.pages.map((p) =>
          p.id === currentPageId ? { ...p, components: newComponents } : p
        ),
      },
      selectedComponentId: clone.id,
    });
    get().pushHistory('Pasted component');
  },

  // UI Actions
  setViewportSize: (size) => set({ viewportSize: size }),
  setZoom: (zoom) => set({ zoom: Math.max(25, Math.min(200, zoom)) }),
  toggleGrid: () => set((s) => ({ showGrid: !s.showGrid })),
  toggleOutlines: () => set((s) => ({ showOutlines: !s.showOutlines })),
  setLeftPanelTab: (tab) => set({ leftPanelTab: tab }),
  setRightPanelTab: (tab) => set({ rightPanelTab: tab }),
  toggleCodeEditor: () => set((s) => ({ showCodeEditor: !s.showCodeEditor })),
  toggleAIPanel: () => set((s) => ({ showAIPanel: !s.showAIPanel })),
  setIsDragging: (dragging) => set({ isDragging: dragging }),
  togglePreviewMode: () => set((s) => ({ previewMode: !s.previewMode })),
  toggleGitHubModal: () => set((s) => ({ showGitHubModal: !s.showGitHubModal })),

  // History
  undo: () => {
    const { history, historyIndex, project } = get();
    if (historyIndex < 0) return;
    const entry = history[historyIndex];
    set({
      project: { ...project, pages: entry.pages },
      historyIndex: historyIndex - 1,
    });
  },

  redo: () => {
    const { history, historyIndex, project } = get();
    if (historyIndex >= history.length - 1) return;
    const entry = history[historyIndex + 1];
    if (!entry) return;
    set({
      project: { ...project, pages: entry.pages },
      historyIndex: historyIndex + 1,
    });
  },

  pushHistory: (description) => {
    const { project, history, historyIndex } = get();
    const entry: HistoryEntry = {
      timestamp: Date.now(),
      description,
      pages: JSON.parse(JSON.stringify(project.pages)),
    };
    const newHistory = [...history.slice(0, historyIndex + 1), entry].slice(-50);
    set({
      history: newHistory,
      historyIndex: newHistory.length - 1,
    });
  },

  // Assets
  addAsset: (asset) =>
    set((state) => ({
      project: {
        ...state.project,
        assets: [...state.project.assets, { ...asset, id: uuidv4() }],
      },
    })),

  removeAsset: (assetId) =>
    set((state) => ({
      project: {
        ...state.project,
        assets: state.project.assets.filter((a) => a.id !== assetId),
      },
    })),

  // AI
  setLLMConfig: (config) =>
    set((state) => ({
      llmConfig: { ...state.llmConfig, ...config },
    })),

  addAIMessage: (message) =>
    set((state) => ({
      aiMessages: [...state.aiMessages, message],
    })),

  setAILoading: (loading) => set({ aiLoading: loading }),

  clearAIMessages: () => set({ aiMessages: [] }),

  // Import
  importReactProject: (result: ImportResult) => {
    const newProject = {
      ...get().project,
      name: result.projectName,
      pages: result.pages,
      globalStyles: result.globalStyles || get().project.globalStyles,
      updatedAt: new Date().toISOString(),
    };
    set({
      project: newProject,
      currentPageId: result.pages[0]?.id ?? '',
      selectedComponentId: null,
      history: [],
      historyIndex: -1,
      projectFileTree: result.fileTree,
    });
    get().pushHistory('Imported project');
  },

  // Global Styles
  setGlobalStyles: (css) =>
    set((state) => ({
      project: { ...state.project, globalStyles: css },
    })),

  // Code Sync
  updatePageFromCode: (pageId, code) => {
    if (!canParseAsPageComponent(code)) return false;
    try {
      const components = parseJSXToComponents(code);
      const { project } = get();
      set({
        project: {
          ...project,
          pages: project.pages.map((p) =>
            p.id === pageId ? { ...p, components } : p
          ),
        },
        selectedComponentId: null,
      });
      get().pushHistory('Updated from code editor');
      return true;
    } catch {
      return false;
    }
  },

  updateCurrentPageFromCode: (code) => {
    const { currentPageId } = get();
    return get().updatePageFromCode(currentPageId, code);
  },

  // Virtual File System
  initProjectFileTree: () => {
    const { project } = get();
    const tree = buildDefaultReactProjectFiles(project.name, project.globalStyles);
    set({ projectFileTree: tree });
    get().syncAllPagesToFileTree();
  },

  setProjectFile: (path, content, language, isGenerated = true) => {
    set((state) => ({
      projectFileTree: setFile(state.projectFileTree, path, content, language, isGenerated),
    }));
  },

  removeProjectFile: (path) => {
    set((state) => ({
      projectFileTree: removeFile(state.projectFileTree, path),
    }));
  },

  getProjectFile: (path) => {
    return get().projectFileTree.files[path];
  },

  getProjectFiles: () => {
    return get().projectFileTree;
  },

  syncPageToFileTree: (pageId) => {
    const { project } = get();
    const page = project.pages.find((p) => p.id === pageId);
    if (!page) return;

    const code = generateReactCode(page);
    const filePath = pageToFilePath(page.name);
    get().setProjectFile(filePath, code, 'tsx', true);
  },

  syncAllPagesToFileTree: () => {
    const { project } = get();

    project.pages.forEach((page) => {
      const code = generateReactCode(page);
      const filePath = pageToFilePath(page.name);
      get().setProjectFile(filePath, code, 'tsx', true);
    });

    const appCode = generateAppTsx(project.pages);
    get().setProjectFile('src/App.tsx', appCode, 'tsx', true);
    get().setProjectFile('src/index.css', project.globalStyles, 'css', true);
  },

  // Helpers
  getCurrentPage: () => {
    const { project, currentPageId } = get();
    return project.pages.find((p) => p.id === currentPageId) ?? project.pages[0];
  },

  getComponentById: (id) => {
    const page = get().getCurrentPage();
    return findComponentById(page.components, id);
  },

  getSelectedComponent: () => {
    const { selectedComponentId } = get();
    if (!selectedComponentId) return null;
    return get().getComponentById(selectedComponentId);
  },
}));
