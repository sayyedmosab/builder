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

function componentToJSX(comp: EditorComponent, level: number = 2): string {
  const styleStr = styleToString(comp.styles);
  const styleAttr = styleStr ? ` style={{${styleStr}}}` : '';

  switch (comp.type) {
    case 'container':
    case 'flex':
    case 'grid': {
      const children = comp.children
        .map((c) => componentToJSX(c, level + 1))
        .join('\n');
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
      return indent(
        `<img src="${comp.props.src as string}" alt="${comp.props.alt as string}"${styleAttr} />`,
        level
      );
    case 'link':
      return indent(
        `<a href="${comp.props.href as string}" target="${comp.props.target as string}"${styleAttr}>${comp.props.content as string}</a>`,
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
        .map((o) => indent(`<option value="${o}">${o}</option>`, level + 1))
        .join('\n');
      return `${indent(`<select name="${comp.props.name as string}"${styleAttr}>`, level)}\n${optionElements}\n${indent('</select>', level)}`;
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
      return indent(`<pre${styleAttr}><code>${comp.props.content as string}</code></pre>`, level);
    case 'list': {
      const items = (comp.props.items as string[]) || [];
      const tag = comp.props.ordered ? 'ol' : 'ul';
      const lis = items.map((item) => indent(`<li>${item}</li>`, level + 1)).join('\n');
      return `${indent(`<${tag}${styleAttr}>`, level)}\n${lis}\n${indent(`</${tag}>`, level)}`;
    }
    case 'badge':
      return indent(`<span${styleAttr}>${comp.props.content as string}</span>`, level);
    case 'avatar':
      return indent(
        `<img src="${comp.props.src as string}" alt="${comp.props.alt as string}"${styleAttr} />`,
        level
      );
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
      return indent(`<div${styleAttr}>${(comp.props.content as string) || ''}</div>`, level);
    }
  }
}

export function generateReactCode(page: Page): string {
  const componentName = page.name.replace(/[^a-zA-Z0-9]/g, '') || 'Page';
  const components = page.components.map((c) => componentToJSX(c, 2)).join('\n');

  return `import React from 'react';

const ${componentName}: React.FC = () => {
  return (
    <div>
${components}
    </div>
  );
};

export default ${componentName};
`;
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
