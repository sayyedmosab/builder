import JSZip from 'jszip';
import type { Project } from '../types/editor';
import type { ProjectFileTree } from '../types/projectFiles';
import { createEmptyProjectFileTree, setFile } from '../types/projectFiles';
import {
  generateReactCode,
  generateAppTsx,
  generateMainTsx,
  generateIndexHtml,
  generateViteConfig,
  generateTsConfig,
  generatePackageJson,
} from './codeGenerator';

export interface GeneratedProjectFiles {
  files: Record<string, string>;
}

export function generateFullReactProject(project: Project): GeneratedProjectFiles {
  const files: Record<string, string> = {};
  const hasMultiplePages = project.pages.length > 1;

  files['package.json'] = generatePackageJson(project.name, hasMultiplePages);
  files['index.html'] = generateIndexHtml(project.name);
  files['vite.config.ts'] = generateViteConfig();
  files['tsconfig.json'] = generateTsConfig();
  files['src/main.tsx'] = generateMainTsx();
  files['src/App.tsx'] = generateAppTsx(project.pages);
  files['src/index.css'] = project.globalStyles || '';

  project.pages.forEach((page) => {
    const pageName = page.name.replace(/[^a-zA-Z0-9]/g, '') || 'Page';
    const code = generateReactCode(page);
    files[`src/pages/${pageName}.tsx`] = code;
  });

  files['src/vite-env.d.ts'] = `/// <reference types="vite/client" />\n`;

  files['README.md'] = `# ${project.name}

Built with [ReactForge Visual Editor](https://reactforge.dev).

## Getting Started

\`\`\`bash
npm install
npm run dev
\`\`\`

## Build

\`\`\`bash
npm run build
\`\`\`
`;

  return { files };
}

export function generateProjectFileTree(project: Project): ProjectFileTree {
  const generated = generateFullReactProject(project);
  let tree = createEmptyProjectFileTree();

  for (const [path, content] of Object.entries(generated.files)) {
    const language = inferLanguage(path);
    tree = setFile(tree, path, content, language, true);
  }

  return tree;
}

function inferLanguage(path: string): 'tsx' | 'ts' | 'css' | 'html' | 'json' | 'text' {
  if (path.endsWith('.tsx')) return 'tsx';
  if (path.endsWith('.ts')) return 'ts';
  if (path.endsWith('.css')) return 'css';
  if (path.endsWith('.html')) return 'html';
  if (path.endsWith('.json')) return 'json';
  return 'text';
}

export async function downloadProjectAsZip(project: Project): Promise<void> {
  const { files } = generateFullReactProject(project);
  const zip = new JSZip();
  const folderName = project.name.toLowerCase().replace(/[^a-z0-9-]/g, '-') || 'react-project';

  for (const [filePath, content] of Object.entries(files)) {
    zip.file(`${folderName}/${filePath}`, content);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${folderName}.zip`;
  a.click();
  URL.revokeObjectURL(url);
}
