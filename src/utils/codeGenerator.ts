import type { EditorComponent, Page, Project, ComponentStyle } from '../types/editor';

function styleToString(styles: ComponentStyle): string {
  return Object.entries(styles)
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `${k}: '${v}'`)
    .join(', ');
}

function styleToCSS(styles: ComponentStyle): string {
  return Object.entries(styles)
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => {
      const cssKey = k.replace(/([A-Z])/g, '-$1').toLowerCase();
      return `  ${cssKey}: ${v};`;
    })
    .join('\n');
}

function indent(str: string, level: number): string {
  const spaces = '  '.repeat(level);
  return str
    .split('\n')
    .map((line) => spaces + line)
    .join('\n');
}

function escapeJSXText(text: string): string {
  if (typeof text !== 'string') return String(text ?? '');
  return text.replace(/[{}<>]/g, (ch) => {
    switch (ch) {
      case '{': return '&#123;';
      case '}': return '&#125;';
      case '<': return '&lt;';
      case '>': return '&gt;';
      default: return ch;
    }
  });
}

function needsUseState(comp: EditorComponent): boolean {
  if (['accordion', 'tabs', 'carousel'].includes(comp.type)) return true;
  return comp.children.some(needsUseState);
}

function pageNeedsState(page: Page): boolean {
  return page.components.some(needsUseState);
}

export function componentToJSX(comp: EditorComponent, level: number = 2): string {
  const styleStr = styleToString(comp.styles);
  const styleAttr = styleStr ? ` style={{${styleStr}}}` : '';

  switch (comp.type) {
    case 'container':
    case 'flex':
    case 'grid': {
      const children = comp.children
        .map((c) => componentToJSX(c, level + 1))
        .join('\n');
      if (children) {
        return `${indent(`<div${styleAttr}>`, level)}\n${children}\n${indent('</div>', level)}`;
      }
      return indent(`<div${styleAttr} />`, level);
    }
    case 'text':
      return indent(`<span${styleAttr}>${escapeJSXText(comp.props.content as string)}</span>`, level);
    case 'heading': {
      const tag = (comp.props.level as string) || 'h2';
      return indent(`<${tag}${styleAttr}>${escapeJSXText(comp.props.content as string)}</${tag}>`, level);
    }
    case 'paragraph':
      return indent(`<p${styleAttr}>${escapeJSXText(comp.props.content as string)}</p>`, level);
    case 'button':
      return indent(`<button${styleAttr}>${escapeJSXText(comp.props.content as string)}</button>`, level);
    case 'image':
      return indent(
        `<img src="${comp.props.src as string}" alt="${comp.props.alt as string}"${styleAttr} />`,
        level
      );
    case 'link':
      return indent(
        `<a href="${comp.props.href as string}" target="${comp.props.target as string}"${styleAttr}>${escapeJSXText(comp.props.content as string)}</a>`,
        level
      );
    case 'input':
      return indent(
        `<input type="${comp.props.type as string}" placeholder="${comp.props.placeholder as string}" name="${comp.props.name as string}"${styleAttr} />`,
        level
      );
    case 'textarea':
      return indent(
        `<textarea placeholder="${comp.props.placeholder as string}" rows={${comp.props.rows as number}} name="${comp.props.name as string}"${styleAttr} />`,
        level
      );
    case 'select': {
      const options = (comp.props.options as string[]) || [];
      const optionElements = options
        .map((o) => indent(`<option value="${o}">${escapeJSXText(o)}</option>`, level + 1))
        .join('\n');
      return `${indent(`<select name="${comp.props.name as string}"${styleAttr}>`, level)}\n${optionElements}\n${indent('</select>', level)}`;
    }
    case 'form': {
      const children = comp.children
        .map((c) => componentToJSX(c, level + 1))
        .join('\n');
      return `${indent(`<form${styleAttr} onSubmit={(e) => e.preventDefault()}>`, level)}\n${children}\n${indent('</form>', level)}`;
    }
    case 'video':
      return indent(
        `<video src="${comp.props.src as string}" controls${styleAttr} />`,
        level
      );
    case 'divider':
      return indent(`<hr${styleAttr} />`, level);
    case 'spacer':
      return indent(`<div${styleAttr} />`, level);
    case 'code':
      return indent(`<pre${styleAttr}><code>${escapeJSXText(comp.props.content as string)}</code></pre>`, level);
    case 'list': {
      const items = (comp.props.items as string[]) || [];
      const tag = comp.props.ordered ? 'ol' : 'ul';
      const lis = items.map((item) => indent(`<li>${escapeJSXText(item)}</li>`, level + 1)).join('\n');
      return `${indent(`<${tag}${styleAttr}>`, level)}\n${lis}\n${indent(`</${tag}>`, level)}`;
    }
    case 'badge':
      return indent(`<span${styleAttr}>${escapeJSXText(comp.props.content as string)}</span>`, level);
    case 'avatar':
      return indent(
        `<img src="${comp.props.src as string}" alt="${comp.props.alt as string}"${styleAttr} />`,
        level
      );
    case 'icon':
      return indent(`<span${styleAttr} role="img" aria-label="${comp.props.icon as string}">⭐</span>`, level);
    case 'card': {
      const children = comp.children
        .map((c) => componentToJSX(c, level + 1))
        .join('\n');
      return `${indent(`<div${styleAttr}>`, level)}\n${children}\n${indent('</div>', level)}`;
    }
    case 'hero': {
      const children = comp.children
        .map((c) => componentToJSX(c, level + 1))
        .join('\n');
      return `${indent(`<section${styleAttr}>`, level)}\n${children}\n${indent('</section>', level)}`;
    }
    case 'navbar': {
      const children = comp.children
        .map((c) => componentToJSX(c, level + 1))
        .join('\n');
      return `${indent(`<nav${styleAttr}>`, level)}\n${children}\n${indent('</nav>', level)}`;
    }
    case 'footer': {
      const children = comp.children
        .map((c) => componentToJSX(c, level + 1))
        .join('\n');
      return `${indent(`<footer${styleAttr}>`, level)}\n${children}\n${indent('</footer>', level)}`;
    }
    case 'modal': {
      const children = comp.children
        .map((c) => componentToJSX(c, level + 2))
        .join('\n');
      const overlayStyle = `style={{position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: '1000'}}`;
      const titleJsx = comp.props.title ? `\n${indent(`<h2 style={{marginBottom: '16px', fontSize: '20px', fontWeight: '600'}}>${escapeJSXText(comp.props.title as string)}</h2>`, level + 1)}` : '';
      return `${indent(`<div ${overlayStyle}>`, level)}\n${indent(`<div${styleAttr}>`, level + 1)}${titleJsx}\n${children}\n${indent('</div>', level + 1)}\n${indent('</div>', level)}`;
    }
    case 'accordion': {
      const items = (comp.props.items as Array<{ title: string; content: string }>) || [];
      const stateVar = `accordion_${comp.id.replace(/-/g, '_').slice(0, 8)}`;
      const lines: string[] = [];
      items.forEach((item, i) => {
        lines.push(indent(`<div style={{borderBottom: '1px solid #e5e7eb'}}>`, level + 1));
        lines.push(indent(`<button`, level + 2));
        lines.push(indent(`  onClick={() => set${capitalize(stateVar)}(prev => prev === ${i} ? -1 : ${i})}`, level + 2));
        lines.push(indent(`  style={{width: '100%', padding: '12px 16px', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', fontSize: '16px', fontWeight: '500', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}`, level + 2));
        lines.push(indent(`>`, level + 2));
        lines.push(indent(`  ${escapeJSXText(item.title)}`, level + 2));
        lines.push(indent(`  <span style={{transform: ${stateVar} === ${i} ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s'}}>▼</span>`, level + 2));
        lines.push(indent(`</button>`, level + 2));
        lines.push(indent(`{${stateVar} === ${i} && (`, level + 2));
        lines.push(indent(`  <div style={{padding: '12px 16px', color: '#6b7280'}}>${escapeJSXText(item.content)}</div>`, level + 2));
        lines.push(indent(`)}`, level + 2));
        lines.push(indent(`</div>`, level + 1));
      });
      return `${indent(`<div${styleAttr}>`, level)}\n${lines.join('\n')}\n${indent('</div>', level)}`;
    }
    case 'tabs': {
      const tabs = (comp.props.tabs as Array<{ label: string; content: string }>) || [];
      const stateVar = `tab_${comp.id.replace(/-/g, '_').slice(0, 8)}`;
      const tabButtons = tabs.map((t, i) =>
        indent(`<button key={${i}} onClick={() => set${capitalize(stateVar)}(${i})} style={{padding: '8px 16px', border: 'none', borderBottom: ${stateVar} === ${i} ? '2px solid #3b82f6' : '2px solid transparent', background: 'none', cursor: 'pointer', fontWeight: ${stateVar} === ${i} ? '600' : '400', color: ${stateVar} === ${i} ? '#3b82f6' : '#6b7280'}}>${escapeJSXText(t.label)}</button>`, level + 2)
      ).join('\n');
      const tabPanels = tabs.map((t, i) =>
        indent(`{${stateVar} === ${i} && <div style={{padding: '16px'}}>${escapeJSXText(t.content)}</div>}`, level + 1)
      ).join('\n');
      return `${indent(`<div${styleAttr}>`, level)}\n${indent('<div style={{display: \'flex\', borderBottom: \'1px solid #e5e7eb\'}}>', level + 1)}\n${tabButtons}\n${indent('</div>', level + 1)}\n${tabPanels}\n${indent('</div>', level)}`;
    }
    case 'carousel': {
      const images = (comp.props.images as string[]) || [];
      const stateVar = `slide_${comp.id.replace(/-/g, '_').slice(0, 8)}`;
      const lines: string[] = [];
      lines.push(indent(`<div${styleAttr}>`, level));
      lines.push(indent(`<div style={{position: 'relative', width: '100%', overflow: 'hidden'}}>`, level + 1));
      images.forEach((src, i) => {
        lines.push(indent(`{${stateVar} === ${i} && <img src="${src}" alt="Slide ${i + 1}" style={{width: '100%', display: 'block'}} />}`, level + 2));
      });
      lines.push(indent(`<div style={{position: 'absolute', bottom: '16px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '8px'}}>`, level + 2));
      images.forEach((_, i) => {
        lines.push(indent(`<button onClick={() => set${capitalize(stateVar)}(${i})} style={{width: '12px', height: '12px', borderRadius: '50%', border: 'none', backgroundColor: ${stateVar} === ${i} ? '#3b82f6' : '#d1d5db', cursor: 'pointer'}} />`, level + 3));
      });
      lines.push(indent(`</div>`, level + 2));
      lines.push(indent(`</div>`, level + 1));
      lines.push(indent(`</div>`, level));
      return lines.join('\n');
    }
    case 'table': {
      const headers = (comp.props.headers as string[]) || [];
      const rows = (comp.props.rows as string[][]) || [];
      const lines: string[] = [];
      lines.push(indent(`<table${styleAttr}>`, level));
      lines.push(indent(`<thead>`, level + 1));
      lines.push(indent(`<tr>`, level + 2));
      headers.forEach((h) => {
        lines.push(indent(`<th style={{padding: '12px 16px', textAlign: 'left', backgroundColor: '#f9fafb', fontWeight: '600', borderBottom: '2px solid #e5e7eb'}}>${escapeJSXText(h)}</th>`, level + 3));
      });
      lines.push(indent(`</tr>`, level + 2));
      lines.push(indent(`</thead>`, level + 1));
      lines.push(indent(`<tbody>`, level + 1));
      rows.forEach((row) => {
        lines.push(indent(`<tr>`, level + 2));
        row.forEach((cell) => {
          lines.push(indent(`<td style={{padding: '12px 16px', borderBottom: '1px solid #e5e7eb'}}>${escapeJSXText(cell)}</td>`, level + 3));
        });
        lines.push(indent(`</tr>`, level + 2));
      });
      lines.push(indent(`</tbody>`, level + 1));
      lines.push(indent(`</table>`, level));
      return lines.join('\n');
    }
    case 'custom-html':
      return indent(
        `<div${styleAttr} dangerouslySetInnerHTML={{__html: \`${comp.props.html as string}\`}} />`,
        level
      );
    default: {
      const children = comp.children
        .map((c) => componentToJSX(c, level + 1))
        .join('\n');
      if (children) {
        return `${indent(`<div${styleAttr}>`, level)}\n${children}\n${indent('</div>', level)}`;
      }
      return indent(`<div${styleAttr}>${escapeJSXText((comp.props.content as string) || '')}</div>`, level);
    }
  }
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function collectStateDeclarations(components: EditorComponent[]): string[] {
  const declarations: string[] = [];

  function walk(comp: EditorComponent) {
    if (comp.type === 'accordion') {
      const stateVar = `accordion_${comp.id.replace(/-/g, '_').slice(0, 8)}`;
      declarations.push(`  const [${stateVar}, set${capitalize(stateVar)}] = useState<number>(-1);`);
    } else if (comp.type === 'tabs') {
      const stateVar = `tab_${comp.id.replace(/-/g, '_').slice(0, 8)}`;
      declarations.push(`  const [${stateVar}, set${capitalize(stateVar)}] = useState<number>(0);`);
    } else if (comp.type === 'carousel') {
      const stateVar = `slide_${comp.id.replace(/-/g, '_').slice(0, 8)}`;
      declarations.push(`  const [${stateVar}, set${capitalize(stateVar)}] = useState<number>(0);`);
    }
    comp.children.forEach(walk);
  }

  components.forEach(walk);
  return declarations;
}

export function generateReactCode(page: Page): string {
  const componentName = page.name.replace(/[^a-zA-Z0-9]/g, '') || 'Page';
  const components = page.components.map((c) => componentToJSX(c, 2)).join('\n');
  const usesState = pageNeedsState(page);
  const stateDecls = collectStateDeclarations(page.components);

  const imports = usesState
    ? `import React, { useState } from 'react';`
    : `import React from 'react';`;

  const stateBlock = stateDecls.length > 0 ? `\n${stateDecls.join('\n')}\n` : '';

  return `${imports}

const ${componentName}: React.FC = () => {${stateBlock}
  return (
    <div>
${components}
    </div>
  );
};

export default ${componentName};
`;
}

export function generateAppTsx(pages: Page[]): string {
  const imports = pages.map((page) => {
    const name = page.name.replace(/[^a-zA-Z0-9]/g, '') || 'Page';
    return `import ${name} from './pages/${name}';`;
  }).join('\n');

  if (pages.length === 1) {
    const name = pages[0].name.replace(/[^a-zA-Z0-9]/g, '') || 'Page';
    return `import React from 'react';
${imports}

const App: React.FC = () => {
  return <${name} />;
};

export default App;
`;
  }

  const routes = pages.map((page) => {
    const name = page.name.replace(/[^a-zA-Z0-9]/g, '') || 'Page';
    return `        <Route path="${page.path}" element={<${name} />} />`;
  }).join('\n');

  return `import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
${imports}

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
${routes}
      </Routes>
    </BrowserRouter>
  );
};

export default App;
`;
}

export function generateMainTsx(): string {
  return `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`;
}

export function generateIndexHtml(projectName: string): string {
  return `<!DOCTYPE html>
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
</html>`;
}

export function generateViteConfig(): string {
  return `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});
`;
}

export function generateTsConfig(): string {
  return JSON.stringify({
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
      noUnusedLocals: false,
      noUnusedParameters: false,
      noFallthroughCasesInSwitch: true,
    },
    include: ['src'],
  }, null, 2);
}

export function generatePackageJson(projectName: string, hasMultiplePages: boolean): string {
  const deps: Record<string, string> = {
    react: '^18.2.0',
    'react-dom': '^18.2.0',
  };
  if (hasMultiplePages) {
    deps['react-router-dom'] = '^6.20.0';
  }

  return JSON.stringify({
    name: projectName.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
    private: true,
    version: '0.1.0',
    type: 'module',
    scripts: {
      dev: 'vite',
      build: 'tsc && vite build',
      preview: 'vite preview',
    },
    dependencies: deps,
    devDependencies: {
      '@types/react': '^18.2.0',
      '@types/react-dom': '^18.2.0',
      '@vitejs/plugin-react': '^4.2.0',
      typescript: '^5.3.0',
      vite: '^5.0.0',
    },
  }, null, 2);
}

export function generateHTML(page: Page, globalStyles: string): string {
  function componentToHTML(comp: EditorComponent, level: number = 3): string {
    const cssStr = styleToCSS(comp.styles);
    const styleAttr = cssStr ? ` style="${Object.entries(comp.styles).filter(([,v]) => v !== undefined && v !== '').map(([k,v]) => `${k.replace(/([A-Z])/g, '-$1').toLowerCase()}: ${v}`).join('; ')}"` : '';

    switch (comp.type) {
      case 'container':
      case 'flex':
      case 'grid': {
        const children = comp.children.map((c) => componentToHTML(c, level + 1)).join('\n');
        return `${indent(`<div${styleAttr}>`, level)}\n${children}\n${indent('</div>', level)}`;
      }
      case 'text':
        return indent(`<span${styleAttr}>${comp.props.content as string}</span>`, level);
      case 'heading': {
        const tag = (comp.props.level as string) || 'h2';
        return indent(`<${tag}${styleAttr}>${comp.props.content as string}</${tag}>`, level);
      }
      case 'paragraph':
        return indent(`<p${styleAttr}>${comp.props.content as string}</p>`, level);
      case 'button':
        return indent(`<button${styleAttr}>${comp.props.content as string}</button>`, level);
      case 'image':
        return indent(`<img src="${comp.props.src as string}" alt="${comp.props.alt as string}"${styleAttr} />`, level);
      case 'link':
        return indent(`<a href="${comp.props.href as string}"${styleAttr}>${comp.props.content as string}</a>`, level);
      case 'input':
        return indent(`<input type="${comp.props.type as string}" placeholder="${comp.props.placeholder as string}"${styleAttr} />`, level);
      default: {
        const children = comp.children.map((c) => componentToHTML(c, level + 1)).join('\n');
        if (children) {
          return `${indent(`<div${styleAttr}>`, level)}\n${children}\n${indent('</div>', level)}`;
        }
        return indent(`<div${styleAttr}>${(comp.props.content as string) || ''}</div>`, level);
      }
    }
  }

  const body = page.components.map((c) => componentToHTML(c)).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${page.meta.title || page.name}</title>
  <style>
${globalStyles}
  </style>
</head>
<body>
  <div id="root">
${body}
  </div>
</body>
</html>`;
}

export function generateProjectExport(project: Project): string {
  const pages = project.pages.map((page) => ({
    name: page.name,
    code: generateReactCode(page),
  }));

  let output = `// Project: ${project.name}\n// Generated by ReactForge Visual Editor\n\n`;

  pages.forEach((page) => {
    output += `// ===== ${page.name}.tsx =====\n${page.code}\n\n`;
  });

  return output;
}
