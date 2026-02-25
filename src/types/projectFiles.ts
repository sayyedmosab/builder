export interface VirtualFile {
  path: string;
  content: string;
  type: 'file';
  language: 'tsx' | 'ts' | 'css' | 'html' | 'json' | 'text';
  isGenerated: boolean;
  lastModified: number;
}

export interface VirtualDirectory {
  path: string;
  type: 'directory';
}

export type VirtualFSEntry = VirtualFile | VirtualDirectory;

export interface ProjectFileTree {
  files: Record<string, VirtualFile>;
}

export interface ReactProjectStructure {
  fileTree: ProjectFileTree;
  entryPoint: string;
  pageFileMap: Record<string, string>;
}

export function createEmptyProjectFileTree(): ProjectFileTree {
  return { files: {} };
}

export function setFile(
  tree: ProjectFileTree,
  path: string,
  content: string,
  language: VirtualFile['language'],
  isGenerated = true
): ProjectFileTree {
  return {
    files: {
      ...tree.files,
      [path]: {
        path,
        content,
        type: 'file',
        language,
        isGenerated,
        lastModified: Date.now(),
      },
    },
  };
}

export function removeFile(tree: ProjectFileTree, path: string): ProjectFileTree {
  const { [path]: _, ...rest } = tree.files;
  return { files: rest };
}

export function getFile(tree: ProjectFileTree, path: string): VirtualFile | undefined {
  return tree.files[path];
}

export function listFiles(tree: ProjectFileTree, directory?: string): VirtualFile[] {
  const entries = Object.values(tree.files);
  if (!directory) return entries;
  const prefix = directory.endsWith('/') ? directory : `${directory}/`;
  return entries.filter((f) => f.path.startsWith(prefix));
}

export function getDirectories(tree: ProjectFileTree): string[] {
  const dirs = new Set<string>();
  for (const path of Object.keys(tree.files)) {
    const parts = path.split('/');
    for (let i = 1; i < parts.length; i++) {
      dirs.add(parts.slice(0, i).join('/'));
    }
  }
  return Array.from(dirs).sort();
}

export function buildDefaultReactProjectFiles(
  projectName: string,
  globalStyles: string
): ProjectFileTree {
  let tree = createEmptyProjectFileTree();

  tree = setFile(tree, 'package.json', JSON.stringify({
    name: projectName.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
    private: true,
    version: '0.1.0',
    type: 'module',
    scripts: {
      dev: 'vite',
      build: 'tsc && vite build',
      preview: 'vite preview',
    },
    dependencies: {
      react: '^18.2.0',
      'react-dom': '^18.2.0',
      'react-router-dom': '^6.20.0',
    },
    devDependencies: {
      '@types/react': '^18.2.0',
      '@types/react-dom': '^18.2.0',
      '@vitejs/plugin-react': '^4.2.0',
      typescript: '^5.3.0',
      vite: '^5.0.0',
    },
  }, null, 2), 'json');

  tree = setFile(tree, 'index.html', `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${projectName}</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`, 'html');

  tree = setFile(tree, 'vite.config.ts', `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});`, 'ts');

  tree = setFile(tree, 'tsconfig.json', JSON.stringify({
    compilerOptions: {
      target: 'ES2020',
      useDefineForClassFields: true,
      lib: ['ES2020', 'DOM', 'DOM.Iterable'],
      module: 'ESNext',
      skipLibCheck: true,
      moduleResolution: 'bundler',
      allowImportingTsExtensions: true,
      resolveJsonModule: true,
      isolatedModules: true,
      noEmit: true,
      jsx: 'react-jsx',
      strict: true,
      noUnusedLocals: true,
      noUnusedParameters: true,
      noFallthroughCasesInSwitch: true,
    },
    include: ['src'],
  }, null, 2), 'json');

  tree = setFile(tree, 'src/main.tsx', `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);`, 'tsx');

  tree = setFile(tree, 'src/App.tsx', `import React from 'react';

const App: React.FC = () => {
  return (
    <div>
      <h1>Welcome</h1>
    </div>
  );
};

export default App;`, 'tsx');

  tree = setFile(tree, 'src/index.css', globalStyles, 'css');

  return tree;
}

export function pageNameToFileName(pageName: string): string {
  return pageName.replace(/[^a-zA-Z0-9]/g, '') || 'Page';
}

export function pageToFilePath(pageName: string): string {
  return `src/pages/${pageNameToFileName(pageName)}.tsx`;
}
