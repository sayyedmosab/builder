import JSZip from 'jszip';
import { v4 as uuidv4 } from 'uuid';
import type { EditorComponent, Page, ComponentType, ComponentStyle } from '../types/editor';
import type { ProjectFileTree } from '../types/projectFiles';
import { setFile, createEmptyProjectFileTree } from '../types/projectFiles';

export interface ImportResult {
  pages: Page[];
  globalStyles: string;
  projectName: string;
  fileTree: ProjectFileTree;
}

interface ParsedJSXNode {
  tag: string;
  props: Record<string, string>;
  styleObj: Record<string, string>;
  children: ParsedJSXNode[];
  textContent: string;
}

const TAG_TO_COMPONENT_TYPE: Record<string, ComponentType> = {
  div: 'container',
  section: 'hero',
  nav: 'navbar',
  footer: 'footer',
  form: 'form',
  span: 'text',
  p: 'paragraph',
  h1: 'heading',
  h2: 'heading',
  h3: 'heading',
  h4: 'heading',
  h5: 'heading',
  h6: 'heading',
  button: 'button',
  img: 'image',
  a: 'link',
  input: 'input',
  textarea: 'textarea',
  select: 'select',
  video: 'video',
  hr: 'divider',
  pre: 'code',
  ul: 'list',
  ol: 'list',
  table: 'table',
};

function detectComponentType(node: ParsedJSXNode): ComponentType {
  const tag = node.tag.toLowerCase();

  if (TAG_TO_COMPONENT_TYPE[tag]) {
    return TAG_TO_COMPONENT_TYPE[tag];
  }

  const style = node.styleObj;
  if (style.display === 'flex' && style.flexDirection === 'row') return 'flex';
  if (style.display === 'grid') return 'grid';
  if (style.display === 'flex') return 'container';

  return 'container';
}

function cssStringToStyleObj(cssStr: string): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cssStr) return result;

  const pairs = cssStr.split(';').filter(Boolean);
  for (const pair of pairs) {
    const colonIdx = pair.indexOf(':');
    if (colonIdx === -1) continue;
    const key = pair.slice(0, colonIdx).trim();
    const value = pair.slice(colonIdx + 1).trim();
    if (key && value) {
      const camelKey = key.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      result[camelKey] = value;
    }
  }
  return result;
}

function parseJSXStyleObject(styleStr: string): Record<string, string> {
  const result: Record<string, string> = {};
  if (!styleStr) return result;

  const cleaned = styleStr.replace(/^\{?\{?/, '').replace(/\}?\}?$/, '').trim();
  const regex = /(\w+)\s*:\s*(?:'([^']*)'|"([^"]*)"|`([^`]*)`|([^,}]+))/g;
  let match;
  while ((match = regex.exec(cleaned)) !== null) {
    const key = match[1];
    const value = (match[2] ?? match[3] ?? match[4] ?? match[5] ?? '').trim();
    if (key && value) {
      result[key] = value;
    }
  }
  return result;
}

function extractTextContent(content: string): string {
  return content
    .replace(/<[^>]*>/g, '')
    .replace(/\{[^}]*\}/g, '')
    .trim();
}

function simpleJSXParse(jsx: string): ParsedJSXNode[] {
  const nodes: ParsedJSXNode[] = [];
  let pos = 0;

  function skipWhitespace() {
    while (pos < jsx.length && /\s/.test(jsx[pos])) pos++;
  }

  function readUntil(ch: string): string {
    const start = pos;
    while (pos < jsx.length && jsx[pos] !== ch) pos++;
    return jsx.slice(start, pos);
  }

  function readQuotedString(): string {
    const quote = jsx[pos];
    pos++;
    const start = pos;
    while (pos < jsx.length && jsx[pos] !== quote) {
      if (jsx[pos] === '\\') pos++;
      pos++;
    }
    const result = jsx.slice(start, pos);
    pos++;
    return result;
  }

  function parseProps(): { props: Record<string, string>; styleObj: Record<string, string> } {
    const props: Record<string, string> = {};
    let styleObj: Record<string, string> = {};

    skipWhitespace();
    while (pos < jsx.length && jsx[pos] !== '>' && jsx[pos] !== '/') {
      skipWhitespace();
      if (jsx[pos] === '>' || jsx[pos] === '/') break;

      const nameStart = pos;
      while (pos < jsx.length && /[a-zA-Z0-9_-]/.test(jsx[pos])) pos++;
      const name = jsx.slice(nameStart, pos);
      if (!name) { pos++; continue; }

      skipWhitespace();
      if (jsx[pos] === '=') {
        pos++;
        skipWhitespace();
        if (jsx[pos] === '"' || jsx[pos] === "'") {
          props[name] = readQuotedString();
        } else if (jsx[pos] === '{') {
          let depth = 0;
          const start = pos;
          while (pos < jsx.length) {
            if (jsx[pos] === '{') depth++;
            else if (jsx[pos] === '}') { depth--; if (depth === 0) { pos++; break; } }
            pos++;
          }
          const val = jsx.slice(start, pos);
          if (name === 'style') {
            styleObj = parseJSXStyleObject(val);
          } else {
            props[name] = val.slice(1, -1).trim();
          }
        } else {
          const valStart = pos;
          while (pos < jsx.length && !/[\s>\/]/.test(jsx[pos])) pos++;
          props[name] = jsx.slice(valStart, pos);
        }
      } else {
        props[name] = 'true';
      }
      skipWhitespace();
    }

    return { props, styleObj };
  }

  function parseNode(): ParsedJSXNode | null {
    skipWhitespace();
    if (pos >= jsx.length) return null;

    if (jsx[pos] !== '<') {
      const text = readUntil('<').trim();
      if (text && !text.startsWith('{')) {
        return {
          tag: '#text',
          props: {},
          styleObj: {},
          children: [],
          textContent: text,
        };
      }
      if (text.startsWith('{')) {
        return null;
      }
      return null;
    }

    if (jsx.slice(pos, pos + 2) === '</') return null;
    if (jsx.slice(pos, pos + 4) === '<!--') {
      pos = jsx.indexOf('-->', pos);
      if (pos === -1) pos = jsx.length;
      else pos += 3;
      return null;
    }

    pos++;
    skipWhitespace();

    const tagStart = pos;
    while (pos < jsx.length && /[a-zA-Z0-9.]/.test(jsx[pos])) pos++;
    const tag = jsx.slice(tagStart, pos);

    if (!tag) return null;

    const { props, styleObj } = parseProps();

    skipWhitespace();

    if (jsx[pos] === '/' && jsx[pos + 1] === '>') {
      pos += 2;
      return { tag, props, styleObj, children: [], textContent: '' };
    }

    if (jsx[pos] === '>') {
      pos++;
    }

    const children: ParsedJSXNode[] = [];
    let textContent = '';

    while (pos < jsx.length) {
      skipWhitespace();
      if (pos >= jsx.length) break;

      if (jsx.slice(pos, pos + 2) === '</') {
        const closeEnd = jsx.indexOf('>', pos);
        if (closeEnd !== -1) pos = closeEnd + 1;
        else pos = jsx.length;
        break;
      }

      if (jsx[pos] === '<') {
        const child = parseNode();
        if (child) {
          if (child.tag === '#text') {
            textContent += child.textContent;
          } else {
            children.push(child);
          }
        }
      } else {
        const text = readUntil('<').trim();
        if (text) textContent += text;
      }
    }

    return { tag, props, styleObj, children, textContent };
  }

  while (pos < jsx.length) {
    skipWhitespace();
    if (pos >= jsx.length) break;
    const node = parseNode();
    if (node && node.tag !== '#text') {
      nodes.push(node);
    }
    if (pos >= jsx.length) break;
  }

  return nodes;
}

function jsxNodeToEditorComponent(
  node: ParsedJSXNode,
  parentId: string | null
): EditorComponent {
  const id = uuidv4();
  const componentType = detectComponentType(node);
  const tag = node.tag.toLowerCase();
  const styles: ComponentStyle = { ...node.styleObj };
  const props: Record<string, unknown> = {};

  switch (componentType) {
    case 'heading':
      props.content = node.textContent || 'Heading';
      props.level = tag.match(/^h[1-6]$/) ? tag : 'h2';
      break;
    case 'paragraph':
      props.content = node.textContent || 'Paragraph text';
      break;
    case 'text':
      props.content = node.textContent || 'Text';
      break;
    case 'button':
      props.content = node.textContent || 'Button';
      break;
    case 'image':
      props.src = node.props.src || 'https://placehold.co/600x400';
      props.alt = node.props.alt || 'Image';
      break;
    case 'link':
      props.content = node.textContent || 'Link';
      props.href = node.props.href || '#';
      props.target = node.props.target || '_blank';
      break;
    case 'input':
      props.type = node.props.type || 'text';
      props.placeholder = node.props.placeholder || '';
      props.name = node.props.name || '';
      break;
    case 'textarea':
      props.placeholder = node.props.placeholder || '';
      props.name = node.props.name || '';
      props.rows = parseInt(node.props.rows || '4', 10);
      break;
    case 'select':
      props.name = node.props.name || '';
      props.options = node.children
        .filter((c) => c.tag === 'option')
        .map((c) => c.textContent || c.props.value || '');
      break;
    case 'video':
      props.src = node.props.src || '';
      props.controls = true;
      break;
    case 'code':
      props.content = node.textContent || '';
      props.language = 'javascript';
      break;
    case 'list': {
      const items = node.children
        .filter((c) => c.tag === 'li')
        .map((c) => c.textContent || '');
      props.items = items.length > 0 ? items : ['Item 1', 'Item 2'];
      props.ordered = tag === 'ol';
      break;
    }
    default:
      if (node.textContent && node.children.length === 0) {
        props.content = node.textContent;
      }
      break;
  }

  const childComponents: EditorComponent[] = [];
  const skipChildConversion = ['select', 'list', 'input', 'textarea', 'image', 'video', 'divider'];
  if (!skipChildConversion.includes(componentType)) {
    for (const child of node.children) {
      if (child.tag === '#text') continue;
      childComponents.push(jsxNodeToEditorComponent(child, id));
    }
  }

  const label = componentType === 'heading'
    ? `Heading (${(props.level as string) || 'h2'})`
    : componentType.charAt(0).toUpperCase() + componentType.slice(1);

  return {
    id,
    type: componentType,
    label,
    props,
    styles,
    children: childComponents,
    parentId,
  };
}

function extractReturnJSX(fileContent: string): string {
  const returnMatch = fileContent.match(/return\s*\(\s*([\s\S]*?)\s*\);\s*\}|return\s*\(\s*([\s\S]*?)\s*\);/);
  if (returnMatch) {
    return (returnMatch[1] || returnMatch[2] || '').trim();
  }

  const simpleReturn = fileContent.match(/return\s+(<[\s\S]*?>[\s\S]*?<\/[^>]+>)\s*;/);
  if (simpleReturn) {
    return simpleReturn[1].trim();
  }

  return '';
}

function extractComponentName(fileContent: string): string {
  const funcMatch = fileContent.match(/(?:export\s+default\s+)?function\s+(\w+)/);
  if (funcMatch) return funcMatch[1];

  const constMatch = fileContent.match(/(?:export\s+)?const\s+(\w+)\s*(?::\s*React\.FC)?\s*=/);
  if (constMatch) return constMatch[1];

  const exportMatch = fileContent.match(/export\s+default\s+(\w+)/);
  if (exportMatch) return exportMatch[1];

  return '';
}

function parseReactFileToComponents(
  fileContent: string,
  _fileName: string
): EditorComponent[] {
  const jsx = extractReturnJSX(fileContent);
  if (!jsx) return [];

  const nodes = simpleJSXParse(jsx);
  const components: EditorComponent[] = [];

  for (const node of nodes) {
    if (node.tag === 'BrowserRouter' || node.tag === 'Routes' || node.tag === 'Router') {
      continue;
    }

    if (node.tag === 'div' && node.children.length > 0 && Object.keys(node.styleObj).length === 0) {
      for (const child of node.children) {
        components.push(jsxNodeToEditorComponent(child, null));
      }
    } else {
      components.push(jsxNodeToEditorComponent(node, null));
    }
  }

  return components;
}

function extractCSSFromFiles(files: Record<string, string>): string {
  let css = '';
  for (const [path, content] of Object.entries(files)) {
    if (path.endsWith('.css')) {
      css += `${content}\n\n`;
    }
  }
  return css.trim();
}

function extractProjectName(files: Record<string, string>): string {
  for (const [path, content] of Object.entries(files)) {
    if (path.endsWith('package.json')) {
      try {
        const pkg = JSON.parse(content);
        if (pkg.name) return pkg.name;
      } catch { /* ignore */ }
    }
  }
  return 'Imported Project';
}

function isPageFile(path: string): boolean {
  const lower = path.toLowerCase();
  if (lower.includes('/node_modules/')) return false;
  if (lower.includes('/dist/')) return false;
  if (lower.includes('/build/')) return false;
  if (!lower.endsWith('.tsx') && !lower.endsWith('.jsx')) return false;
  if (lower.endsWith('main.tsx') || lower.endsWith('main.jsx')) return false;
  if (lower.endsWith('index.tsx') && lower.includes('/src/index')) return false;
  if (lower.includes('vite-env')) return false;
  return true;
}

function getPageNameFromPath(filePath: string): string {
  const parts = filePath.split('/');
  const fileName = parts[parts.length - 1];
  return fileName.replace(/\.(tsx|jsx)$/, '');
}

function getRoutePathFromName(name: string): string {
  if (name.toLowerCase() === 'app' || name.toLowerCase() === 'home') return '/';
  return `/${name.toLowerCase().replace(/([A-Z])/g, (m, c, i) => (i ? '-' : '') + c.toLowerCase())}`;
}

export async function importReactProjectFromZip(file: File): Promise<ImportResult> {
  const zip = await JSZip.loadAsync(file);
  const fileContents: Record<string, string> = {};

  let rootPrefix = '';
  const entries = Object.keys(zip.files);
  if (entries.length > 0) {
    const firstEntry = entries[0];
    const slashIdx = firstEntry.indexOf('/');
    if (slashIdx > 0) {
      const potentialRoot = firstEntry.slice(0, slashIdx + 1);
      const allHaveRoot = entries.every((e) => e.startsWith(potentialRoot) || e === potentialRoot.slice(0, -1));
      if (allHaveRoot) {
        rootPrefix = potentialRoot;
      }
    }
  }

  const readPromises: Promise<void>[] = [];
  zip.forEach((relativePath, zipEntry) => {
    if (zipEntry.dir) return;
    if (relativePath.includes('node_modules/')) return;
    if (relativePath.includes('.git/')) return;

    readPromises.push(
      zipEntry.async('string').then((content) => {
        const cleanPath = rootPrefix ? relativePath.replace(rootPrefix, '') : relativePath;
        fileContents[cleanPath] = content;
      })
    );
  });

  await Promise.all(readPromises);

  const projectName = extractProjectName(fileContents);
  const globalStyles = extractCSSFromFiles(fileContents);

  const pages: Page[] = [];
  const pageFiles = Object.entries(fileContents).filter(([path]) => isPageFile(path));

  let appFile: [string, string] | undefined;
  const componentFiles: [string, string][] = [];

  for (const [path, content] of pageFiles) {
    const name = getPageNameFromPath(path);
    if (name.toLowerCase() === 'app') {
      appFile = [path, content];
    } else {
      componentFiles.push([path, content]);
    }
  }

  if (componentFiles.length === 0 && appFile) {
    componentFiles.push(appFile);
    appFile = undefined;
  }

  for (const [path, content] of componentFiles) {
    const pageName = extractComponentName(content) || getPageNameFromPath(path);
    const components = parseReactFileToComponents(content, path);

    pages.push({
      id: uuidv4(),
      name: pageName,
      path: getRoutePathFromName(pageName),
      components,
      meta: {
        title: pageName,
        description: '',
      },
    });
  }

  if (pages.length === 0) {
    pages.push({
      id: uuidv4(),
      name: 'Home',
      path: '/',
      components: [],
      meta: { title: 'Home', description: '' },
    });
  }

  let fileTree = createEmptyProjectFileTree();
  for (const [path, content] of Object.entries(fileContents)) {
    let lang: 'tsx' | 'ts' | 'css' | 'html' | 'json' | 'text' = 'text';
    if (path.endsWith('.tsx') || path.endsWith('.jsx')) lang = 'tsx';
    else if (path.endsWith('.ts')) lang = 'ts';
    else if (path.endsWith('.css')) lang = 'css';
    else if (path.endsWith('.html')) lang = 'html';
    else if (path.endsWith('.json')) lang = 'json';

    fileTree = setFile(fileTree, path, content, lang, false);
  }

  return {
    pages,
    globalStyles,
    projectName,
    fileTree,
  };
}

export async function importReactProjectFromFiles(fileList: FileList): Promise<ImportResult> {
  const fileContents: Record<string, string> = {};

  const readPromises: Promise<void>[] = [];
  for (let i = 0; i < fileList.length; i++) {
    const file = fileList[i];
    const path = file.webkitRelativePath || file.name;
    if (path.includes('node_modules/')) continue;
    if (path.includes('.git/')) continue;

    readPromises.push(
      file.text().then((content) => {
        const parts = path.split('/');
        const cleanPath = parts.length > 1 ? parts.slice(1).join('/') : path;
        fileContents[cleanPath] = content;
      })
    );
  }

  await Promise.all(readPromises);

  const projectName = extractProjectName(fileContents);
  const globalStyles = extractCSSFromFiles(fileContents);

  const pages: Page[] = [];
  const pageFiles = Object.entries(fileContents).filter(([p]) => isPageFile(p));

  let appFile: [string, string] | undefined;
  const componentFiles: [string, string][] = [];

  for (const [path, content] of pageFiles) {
    const name = getPageNameFromPath(path);
    if (name.toLowerCase() === 'app') {
      appFile = [path, content];
    } else {
      componentFiles.push([path, content]);
    }
  }

  if (componentFiles.length === 0 && appFile) {
    componentFiles.push(appFile);
    appFile = undefined;
  }

  for (const [path, content] of componentFiles) {
    const pageName = extractComponentName(content) || getPageNameFromPath(path);
    const components = parseReactFileToComponents(content, path);

    pages.push({
      id: uuidv4(),
      name: pageName,
      path: getRoutePathFromName(pageName),
      components,
      meta: { title: pageName, description: '' },
    });
  }

  if (pages.length === 0) {
    pages.push({
      id: uuidv4(),
      name: 'Home',
      path: '/',
      components: [],
      meta: { title: 'Home', description: '' },
    });
  }

  let fileTree = createEmptyProjectFileTree();
  for (const [path, content] of Object.entries(fileContents)) {
    let lang: 'tsx' | 'ts' | 'css' | 'html' | 'json' | 'text' = 'text';
    if (path.endsWith('.tsx') || path.endsWith('.jsx')) lang = 'tsx';
    else if (path.endsWith('.ts')) lang = 'ts';
    else if (path.endsWith('.css')) lang = 'css';
    else if (path.endsWith('.html')) lang = 'html';
    else if (path.endsWith('.json')) lang = 'json';

    fileTree = setFile(fileTree, path, content, lang, false);
  }

  return {
    pages,
    globalStyles,
    projectName,
    fileTree,
  };
}
