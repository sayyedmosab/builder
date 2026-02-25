# ReactForge — React Visual Website Builder

A professional React-based visual website builder with drag-and-drop editing, AI assistance, GitHub integration, and Arabic RTL UI. Users can create React apps visually, import existing projects, export as ZIP, preview live, and sync code bi-directionally.

## Project Structure

```
├── src/
│   ├── App.tsx                              # Main app with view routing (Landing, Auth, Dashboard, Editor)
│   ├── main.tsx                             # React entry point
│   ├── index.css                            # Global styles, CSS design tokens, component classes
│   ├── components/
│   │   ├── ai/AIPanel.tsx                   # AI assistant panel with LLM config
│   │   ├── canvas/
│   │   │   ├── EditorCanvas.tsx             # Main drag-and-drop canvas with dot grid & empty state
│   │   │   ├── ComponentRenderer.tsx        # Renders dropped components visually
│   │   │   └── LivePreview.tsx              # Sandboxed iframe live preview of generated app
│   │   ├── modals/
│   │   │   ├── ConfirmDialog.tsx            # Confirmation dialog
│   │   │   └── GitHubModal.tsx              # GitHub connect/push/pull modal
│   │   ├── panels/
│   │   │   ├── LeftPanel.tsx                # Left sidebar (Components, Layers, Pages, Assets)
│   │   │   ├── RightPanel.tsx               # Right sidebar (Style, Props, Advanced)
│   │   │   ├── ComponentLibrary.tsx         # Draggable component library with category pills
│   │   │   ├── LayersPanel.tsx              # Component layers tree
│   │   │   ├── PagesPanel.tsx               # Pages management
│   │   │   ├── AssetsPanel.tsx              # Assets management
│   │   │   ├── PropsEditor.tsx              # Component properties editor
│   │   │   ├── StyleEditor.tsx              # Component style editor
│   │   │   └── CodeEditor.tsx               # Monaco code editor with two-way sync & file tabs
│   │   └── toolbar/TopToolbar.tsx           # Top toolbar (undo, redo, preview, import, export, GitHub, save)
│   ├── hooks/useKeyboardShortcuts.ts        # Keyboard shortcuts hook
│   ├── i18n/                                # Arabic translations
│   │   ├── ar.ts                            # Arabic language strings
│   │   └── index.ts                         # i18n exports
│   ├── pages/
│   │   ├── LandingPage.tsx                  # Marketing landing page
│   │   ├── AuthPage.tsx                     # Login/Register page
│   │   └── Dashboard.tsx                    # Project dashboard
│   ├── store/
│   │   ├── editorStore.ts                   # Zustand editor state (components, pages, history, preview, GitHub)
│   │   └── authStore.ts                     # Zustand auth state
│   ├── types/
│   │   ├── editor.ts                        # Editor TypeScript types
│   │   └── projectFiles.ts                  # Virtual file system types
│   └── utils/
│       ├── aiService.ts                     # AI service integration
│       ├── codeGenerator.ts                 # HTML/React code generator
│       ├── reactProjectGenerator.ts         # Full React project generator + ZIP export
│       ├── reactProjectImporter.ts          # ZIP/folder import → editor components
│       ├── jsxParser.ts                     # JSX string → component tree parser (for two-way sync)
│       ├── githubService.ts                 # GitHub REST API client (repos, push, pull)
│       ├── componentDefaults.ts             # Default component configs & icon mappings
│       ├── constants.ts                     # App constants
│       └── oauthService.ts                  # OAuth service
├── index.html                               # HTML entry point
├── vite.config.ts                           # Vite config (port 5000, allowedHosts: true)
├── tsconfig.json                            # TypeScript config
└── package.json                             # Dependencies and scripts
```

## Tech Stack

- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite 7
- **Styling**: Tailwind CSS 4 + CSS custom properties (design tokens)
- **State Management**: Zustand
- **Drag & Drop**: @dnd-kit
- **Code Editor**: Monaco Editor (@monaco-editor/react)
- **Notifications**: react-hot-toast
- **ZIP**: JSZip + file-saver
- **Icons**: react-icons (fi + lu sets)
- **Runtime**: Node.js 20
- **Port**: 5000

## CSS Design System

All UI colors use CSS custom properties defined in `:root` of `index.css`:
- Surfaces: `--color-base`, `--color-surface-1/2/3` (elevation hierarchy)
- Borders: `--color-border-subtle/default/strong`
- Text: `--color-text-primary/secondary/tertiary`
- Accent: `--color-accent`, `--color-accent-hover`, `--color-accent-subtle`
- Icons: `--color-icon-default` (0.40), `--color-icon-hover` (0.75), `--color-icon-active` (1.0)

Key CSS classes: `.toolbar-btn`, `.comp-btn`, `.pill-tab`, `.pill-tab-group`, `.canvas-surround`, `.canvas-frame`, `.section-header`, `.panel-noise`

Fonts: Inter (UI chrome), Tajawal (Arabic content)

## Key Features

1. **Visual Editor**: Drag-and-drop components onto canvas, style them visually
2. **Live Preview**: Toggle preview mode to see generated app in sandboxed iframe
3. **Code Editor Sync**: Two-way sync between visual canvas and Monaco code editor
4. **React Project Export**: Download complete Vite React app as ZIP (npm install && npm run dev)
5. **Project Import**: Import existing React projects from ZIP files
6. **GitHub Integration**: Connect via PAT, push/pull projects to/from GitHub repos
7. **AI Assistant**: LLM-powered design assistant
8. **Multi-page**: Create and manage multiple pages with routing

## Development

```bash
npm run dev    # Start dev server on port 5000
npm run build  # Build for production (outputs to dist/)
```

## Deployment

Configured as a static site deployment:
- Build command: `npm run build`
- Public directory: `dist`
