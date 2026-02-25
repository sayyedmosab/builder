# React Visual Editor (Builder)

A React-based visual website builder with drag-and-drop editing, AI assistance, and Arabic RTL UI.

## Project Structure

```
├── src/
│   ├── App.tsx                          # Main app with routing (Landing, Auth, Dashboard, Editor)
│   ├── main.tsx                         # React entry point
│   ├── index.css                        # Global styles (Tailwind CSS)
│   ├── components/
│   │   ├── ai/AIPanel.tsx               # AI assistant panel
│   │   ├── canvas/
│   │   │   ├── EditorCanvas.tsx          # Main drag-and-drop canvas
│   │   │   └── ComponentRenderer.tsx     # Renders dropped components
│   │   ├── modals/ConfirmDialog.tsx      # Confirmation dialog
│   │   ├── panels/
│   │   │   ├── LeftPanel.tsx             # Left sidebar container
│   │   │   ├── RightPanel.tsx            # Right sidebar container
│   │   │   ├── ComponentLibrary.tsx      # Draggable component library
│   │   │   ├── LayersPanel.tsx           # Component layers tree
│   │   │   ├── PagesPanel.tsx            # Pages management
│   │   │   ├── AssetsPanel.tsx           # Assets management
│   │   │   ├── PropsEditor.tsx           # Component properties editor
│   │   │   ├── StyleEditor.tsx           # Component style editor
│   │   │   └── CodeEditor.tsx            # Monaco code editor
│   │   └── toolbar/TopToolbar.tsx        # Top toolbar (undo, redo, preview, etc.)
│   ├── hooks/useKeyboardShortcuts.ts     # Keyboard shortcuts hook
│   ├── i18n/                             # Internationalization (Arabic)
│   ├── pages/
│   │   ├── LandingPage.tsx               # Marketing landing page
│   │   ├── AuthPage.tsx                  # Login/Register page
│   │   └── Dashboard.tsx                 # Project dashboard
│   ├── store/
│   │   ├── editorStore.ts                # Zustand editor state
│   │   └── authStore.ts                  # Zustand auth state
│   ├── types/editor.ts                   # TypeScript type definitions
│   └── utils/
│       ├── aiService.ts                  # AI service integration
│       ├── codeGenerator.ts              # Code export generator
│       ├── componentDefaults.ts          # Default component configs
│       ├── constants.ts                  # App constants
│       └── oauthService.ts              # OAuth service
├── index.html                            # HTML entry point
├── vite.config.ts                        # Vite config (port 5000, allowedHosts: true)
├── tsconfig.json                         # TypeScript config
└── package.json                          # Dependencies and scripts
```

## Tech Stack

- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite 7
- **Styling**: Tailwind CSS 4
- **State Management**: Zustand
- **Drag & Drop**: @dnd-kit
- **Code Editor**: Monaco Editor
- **Notifications**: react-hot-toast
- **Runtime**: Node.js 20
- **Port**: 5000

## Key Dependencies

- `@dnd-kit/core`, `@dnd-kit/sortable` - Drag and drop
- `@monaco-editor/react` - Code editing
- `zustand` - State management
- `react-colorful` - Color picker
- `react-resizable-panels` - Resizable layout panels
- `react-icons` - Icon library
- `dompurify` - HTML sanitization
- `uuid` - Unique ID generation

## Development

```bash
npm run dev    # Start dev server on port 5000
npm run build  # Build for production (outputs to dist/)
```

## Deployment

Configured as a static site deployment:
- Build command: `npm run build`
- Public directory: `dist`
