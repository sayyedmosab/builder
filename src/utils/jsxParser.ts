import { v4 as uuidv4 } from 'uuid';
import type { EditorComponent, ComponentType, ComponentStyle } from '../types/editor';

interface ParsedJSXNode {
  tag: string;
  attrs: Record<string, string>;
  style: ComponentStyle;
  children: (ParsedJSXNode | string)[];
  selfClosing: boolean;
}

function parseStyleObject(styleStr: string): ComponentStyle {
  const style: ComponentStyle = {};
  const cleaned = styleStr.replace(/^\{\{/, '').replace(/\}\}$/, '').trim();
  if (!cleaned) return style;

  const regex = /(\w+)\s*:\s*(?:'([^']*)'|"([^"]*)"|`([^`]*)`|(\d+))/g;
  let match;
  while ((match = regex.exec(cleaned)) !== null) {
    const key = match[1];
    const value = match[2] ?? match[3] ?? match[4] ?? match[5];
    if (key && value !== undefined) {
      style[key] = value;
    }
  }
  return style;
}

function parseAttributes(attrString: string): { attrs: Record<string, string>; style: ComponentStyle } {
  const attrs: Record<string, string> = {};
  let style: ComponentStyle = {};

  const styleMatch = attrString.match(/style=\{\{([\s\S]*?)\}\}/);
  if (styleMatch) {
    style = parseStyleObject(`{{${styleMatch[1]}}}`);
    attrString = attrString.replace(/style=\{\{[\s\S]*?\}\}/, '');
  }

  const attrRegex = /(\w+)="([^"]*)"/g;
  let match;
  while ((match = attrRegex.exec(attrString)) !== null) {
    attrs[match[1]] = match[2];
  }

  const attrRegex2 = /(\w+)=\{(\d+)\}/g;
  while ((match = attrRegex2.exec(attrString)) !== null) {
    attrs[match[1]] = match[2];
  }

  return { attrs, style };
}

function skipWhitespace(jsx: string, pos: number): number {
  while (pos < jsx.length && /\s/.test(jsx[pos])) pos++;
  return pos;
}

function parseJSXNodes(jsx: string): ParsedJSXNode[] {
  const nodes: ParsedJSXNode[] = [];
  let pos = 0;

  while (pos < jsx.length) {
    pos = skipWhitespace(jsx, pos);
    if (pos >= jsx.length) break;

    if (jsx[pos] === '<') {
      if (jsx[pos + 1] === '/') break;

      const tagMatch = jsx.slice(pos).match(/^<(\w+)([\s\S]*?)(\/?)\s*>/);
      if (!tagMatch) { pos++; continue; }

      const tag = tagMatch[1];
      const attrStr = tagMatch[2];
      const selfClose = tagMatch[3] === '/';
      const { attrs, style } = parseAttributes(attrStr);

      pos += tagMatch[0].length;

      if (selfClose) {
        nodes.push({ tag, attrs, style, children: [], selfClosing: true });
      } else {
        const children: (ParsedJSXNode | string)[] = [];
        const childNodes = parseJSXNodesUntilClose(jsx, pos, tag);
        children.push(...childNodes.children);
        pos = childNodes.endPos;
        nodes.push({ tag, attrs, style, children, selfClosing: false });
      }
    } else {
      let textEnd = jsx.indexOf('<', pos);
      if (textEnd === -1) textEnd = jsx.length;
      const text = jsx.slice(pos, textEnd).trim();
      if (text) {
        nodes.push({ tag: '#text', attrs: {}, style: {}, children: [text], selfClosing: false });
      }
      pos = textEnd;
    }
  }

  return nodes;
}

function parseJSXNodesUntilClose(jsx: string, startPos: number, parentTag: string): { children: (ParsedJSXNode | string)[]; endPos: number } {
  const children: (ParsedJSXNode | string)[] = [];
  let pos = startPos;

  while (pos < jsx.length) {
    pos = skipWhitespace(jsx, pos);
    if (pos >= jsx.length) break;

    const closeTag = `</${parentTag}>`;
    if (jsx.slice(pos).startsWith(closeTag)) {
      pos += closeTag.length;
      return { children, endPos: pos };
    }

    if (jsx[pos] === '{') {
      let braceCount = 1;
      let end = pos + 1;
      while (end < jsx.length && braceCount > 0) {
        if (jsx[end] === '{') braceCount++;
        else if (jsx[end] === '}') braceCount--;
        end++;
      }
      pos = end;
      continue;
    }

    if (jsx[pos] === '<') {
      if (jsx[pos + 1] === '/') {
        const closeMatch = jsx.slice(pos).match(/^<\/(\w+)>/);
        if (closeMatch) {
          pos += closeMatch[0].length;
          return { children, endPos: pos };
        }
      }

      const tagMatch = jsx.slice(pos).match(/^<(\w+)([\s\S]*?)(\/?)\s*>/);
      if (!tagMatch) { pos++; continue; }

      const tag = tagMatch[1];
      const attrStr = tagMatch[2];
      const selfClose = tagMatch[3] === '/';
      const { attrs, style } = parseAttributes(attrStr);

      pos += tagMatch[0].length;

      if (selfClose) {
        children.push({ tag, attrs, style, children: [], selfClosing: true });
      } else {
        const inner = parseJSXNodesUntilClose(jsx, pos, tag);
        children.push({ tag, attrs, style, children: inner.children, selfClosing: false });
        pos = inner.endPos;
      }
    } else {
      let textEnd = pos;
      while (textEnd < jsx.length && jsx[textEnd] !== '<' && jsx[textEnd] !== '{') textEnd++;
      const text = jsx.slice(pos, textEnd).trim();
      if (text) {
        children.push(text);
      }
      pos = textEnd;
    }
  }

  return { children, endPos: pos };
}

function tagToComponentType(tag: string): ComponentType {
  const mapping: Record<string, ComponentType> = {
    div: 'container',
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
    form: 'form',
    video: 'video',
    hr: 'divider',
    pre: 'code',
    nav: 'navbar',
    footer: 'footer',
    section: 'hero',
    table: 'table',
    ul: 'list',
    ol: 'list',
  };
  return mapping[tag] || 'container';
}

function getTextContent(children: (ParsedJSXNode | string)[]): string {
  return children
    .map((c) => {
      if (typeof c === 'string') return c;
      if (c.tag === '#text' && c.children.length > 0) return c.children[0] as string;
      return '';
    })
    .join('')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#123;/g, '{')
    .replace(/&#125;/g, '}')
    .trim();
}

function parsedNodeToComponent(node: ParsedJSXNode, parentId: string | null): EditorComponent | null {
  if (node.tag === '#text') return null;

  const id = uuidv4();
  const type = tagToComponentType(node.tag);

  const props: Record<string, unknown> = {};
  const styles: ComponentStyle = { ...node.style };

  if (['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(node.tag)) {
    props.level = node.tag;
    props.content = getTextContent(node.children);
  } else if (['span', 'p', 'button'].includes(node.tag)) {
    props.content = getTextContent(node.children);
  } else if (node.tag === 'a') {
    props.content = getTextContent(node.children);
    props.href = node.attrs.href || '#';
    props.target = node.attrs.target || '_self';
  } else if (node.tag === 'img') {
    props.src = node.attrs.src || '';
    props.alt = node.attrs.alt || '';
  } else if (node.tag === 'input') {
    props.type = node.attrs.type || 'text';
    props.placeholder = node.attrs.placeholder || '';
    props.name = node.attrs.name || '';
  } else if (node.tag === 'textarea') {
    props.placeholder = node.attrs.placeholder || '';
    props.name = node.attrs.name || '';
    props.rows = parseInt(node.attrs.rows || '4', 10);
  } else if (node.tag === 'video') {
    props.src = node.attrs.src || '';
  } else if (node.tag === 'ul' || node.tag === 'ol') {
    props.ordered = node.tag === 'ol';
    props.items = node.children
      .filter((c): c is ParsedJSXNode => typeof c !== 'string' && c.tag === 'li')
      .map((li) => getTextContent(li.children));
  }

  if (styles.display === 'flex' && styles.flexDirection === 'row') {
    (type as string);
  }
  if (styles.display === 'grid') {
    (type as string);
  }

  const childComponents: EditorComponent[] = [];
  const hasTextContent = ['text', 'heading', 'paragraph', 'button', 'link', 'code'].includes(type);

  if (!hasTextContent) {
    for (const child of node.children) {
      if (typeof child === 'string') continue;
      if (child.tag === '#text') continue;
      const childComp = parsedNodeToComponent(child, id);
      if (childComp) childComponents.push(childComp);
    }
  }

  let resolvedType: ComponentType = type;
  if (type === 'container' && styles.display === 'flex' && styles.flexDirection === 'row') {
    resolvedType = 'flex';
  } else if (type === 'container' && styles.display === 'grid') {
    resolvedType = 'grid';
  }

  return {
    id,
    type: resolvedType,
    label: node.tag === 'div' ? 'Container' : node.tag.charAt(0).toUpperCase() + node.tag.slice(1),
    props,
    styles,
    children: childComponents,
    parentId,
  };
}

export function parseJSXToComponents(jsxCode: string): EditorComponent[] {
  const returnMatch = jsxCode.match(/return\s*\(\s*([\s\S]*?)\s*\);/);
  if (!returnMatch) return [];

  let returnBlock = returnMatch[1].trim();

  const wrapperMatch = returnBlock.match(/^<div>\s*([\s\S]*)\s*<\/div>$/);
  if (wrapperMatch) {
    returnBlock = wrapperMatch[1];
  }

  const nodes = parseJSXNodes(returnBlock);
  const components: EditorComponent[] = [];

  for (const node of nodes) {
    if (typeof node === 'string') continue;
    const comp = parsedNodeToComponent(node, null);
    if (comp) components.push(comp);
  }

  return components;
}

export function canParseAsPageComponent(code: string): boolean {
  return /const\s+\w+\s*:\s*React\.FC\s*=\s*\(\)\s*=>\s*\{/.test(code) &&
         /return\s*\(/.test(code);
}
