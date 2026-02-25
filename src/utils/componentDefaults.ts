import type { ComponentType, ComponentStyle, EditorComponent } from '../types/editor';
import { v4 as uuidv4 } from 'uuid';

interface ComponentDefinition {
  label: string;
  icon: string;
  category: 'basic' | 'layout' | 'form' | 'media' | 'advanced' | 'sections';
  defaultProps: Record<string, unknown>;
  defaultStyles: ComponentStyle;
  defaultChildren?: () => EditorComponent[];
  description: string;
}

export const componentDefinitions: Record<ComponentType, ComponentDefinition> = {
  container: {
    label: 'Container',
    icon: 'LuSquareDashed',
    category: 'layout',
    description: 'A flexible container to group elements',
    defaultProps: {},
    defaultStyles: {
      display: 'flex',
      flexDirection: 'column',
      padding: '16px',
      minHeight: '100px',
      width: '100%',
    },
  },
  flex: {
    label: 'Flex Row',
    icon: 'FiColumns',
    category: 'layout',
    description: 'Horizontal flex container',
    defaultProps: {},
    defaultStyles: {
      display: 'flex',
      flexDirection: 'row',
      gap: '16px',
      padding: '16px',
      minHeight: '80px',
      width: '100%',
      alignItems: 'center',
    },
  },
  grid: {
    label: 'Grid',
    icon: 'FiGrid',
    category: 'layout',
    description: 'CSS Grid layout container',
    defaultProps: {},
    defaultStyles: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: '16px',
      padding: '16px',
      minHeight: '100px',
      width: '100%',
    },
  },
  text: {
    label: 'Text',
    icon: 'FiType',
    category: 'basic',
    description: 'A text span element',
    defaultProps: { content: 'Edit this text' },
    defaultStyles: {
      fontSize: '16px',
      color: '#333333',
    },
  },
  heading: {
    label: 'Heading',
    icon: 'FiHash',
    category: 'basic',
    description: 'A heading element (h1-h6)',
    defaultProps: { content: 'Heading', level: 'h2' },
    defaultStyles: {
      fontSize: '32px',
      fontWeight: '700',
      color: '#111111',
      marginBottom: '16px',
    },
  },
  paragraph: {
    label: 'Paragraph',
    icon: 'FiAlignLeft',
    category: 'basic',
    description: 'A paragraph of text',
    defaultProps: {
      content:
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    },
    defaultStyles: {
      fontSize: '16px',
      lineHeight: '1.6',
      color: '#555555',
      marginBottom: '16px',
    },
  },
  button: {
    label: 'Button',
    icon: 'LuRectangleHorizontal',
    category: 'basic',
    description: 'A clickable button element',
    defaultProps: { content: 'Click Me', variant: 'primary' },
    defaultStyles: {
      padding: '12px 24px',
      backgroundColor: '#3b82f6',
      color: '#ffffff',
      borderRadius: '8px',
      fontSize: '16px',
      fontWeight: '600',
      border: 'none',
      cursor: 'pointer',
      textAlign: 'center',
      display: 'inline-block',
    },
  },
  image: {
    label: 'Image',
    icon: 'FiImage',
    category: 'media',
    description: 'An image element',
    defaultProps: {
      src: 'https://placehold.co/600x400/e2e8f0/64748b?text=Image',
      alt: 'Placeholder image',
    },
    defaultStyles: {
      width: '100%',
      maxWidth: '600px',
      height: 'auto',
      borderRadius: '8px',
    },
  },
  link: {
    label: 'Link',
    icon: 'FiLink',
    category: 'basic',
    description: 'A hyperlink element',
    defaultProps: { content: 'Click here', href: '#', target: '_blank' },
    defaultStyles: {
      color: '#3b82f6',
      textDecoration: 'underline',
      fontSize: '16px',
      cursor: 'pointer',
    },
  },
  input: {
    label: 'Input',
    icon: 'FiEdit3',
    category: 'form',
    description: 'A text input field',
    defaultProps: { placeholder: 'Enter text...', type: 'text', name: 'input' },
    defaultStyles: {
      padding: '10px 14px',
      border: '1px solid #d1d5db',
      borderRadius: '8px',
      fontSize: '16px',
      width: '100%',
      maxWidth: '400px',
    },
  },
  textarea: {
    label: 'Textarea',
    icon: 'FiFileText',
    category: 'form',
    description: 'A multi-line text input',
    defaultProps: { placeholder: 'Enter text...', rows: 4, name: 'textarea' },
    defaultStyles: {
      padding: '10px 14px',
      border: '1px solid #d1d5db',
      borderRadius: '8px',
      fontSize: '16px',
      width: '100%',
      maxWidth: '400px',
      minHeight: '100px',
    },
  },
  select: {
    label: 'Select',
    icon: 'FiChevronDown',
    category: 'form',
    description: 'A dropdown select field',
    defaultProps: {
      options: ['Option 1', 'Option 2', 'Option 3'],
      name: 'select',
    },
    defaultStyles: {
      padding: '10px 14px',
      border: '1px solid #d1d5db',
      borderRadius: '8px',
      fontSize: '16px',
      width: '100%',
      maxWidth: '400px',
    },
  },
  video: {
    label: 'Video',
    icon: 'FiVideo',
    category: 'media',
    description: 'An embedded video',
    defaultProps: {
      src: 'https://www.w3schools.com/html/mov_bbb.mp4',
      controls: true,
    },
    defaultStyles: {
      width: '100%',
      maxWidth: '640px',
      borderRadius: '8px',
    },
  },
  divider: {
    label: 'Divider',
    icon: 'FiMinus',
    category: 'basic',
    description: 'A horizontal divider line',
    defaultProps: {},
    defaultStyles: {
      width: '100%',
      height: '1px',
      backgroundColor: '#e5e7eb',
      margin: '16px 0',
    },
  },
  spacer: {
    label: 'Spacer',
    icon: 'FiMaximize2',
    category: 'basic',
    description: 'An empty space element',
    defaultProps: {},
    defaultStyles: {
      height: '40px',
      width: '100%',
    },
  },
  icon: {
    label: 'Icon',
    icon: 'FiStar',
    category: 'basic',
    description: 'An icon element',
    defaultProps: { icon: 'star', size: 24 },
    defaultStyles: {
      color: '#6b7280',
      display: 'inline-flex',
    },
  },
  card: {
    label: 'Card',
    icon: 'FiSquare',
    category: 'advanced',
    description: 'A card component with shadow',
    defaultProps: {},
    defaultStyles: {
      display: 'flex',
      flexDirection: 'column',
      padding: '24px',
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.06)',
      border: '1px solid #e5e7eb',
      width: '100%',
      maxWidth: '400px',
    },
    defaultChildren: () => [
      createComponent('heading', { content: 'Card Title', level: 'h3' }, {
        fontSize: '20px',
        fontWeight: '600',
        marginBottom: '8px',
      }),
      createComponent('paragraph', {
        content: 'Card description text goes here. This can contain any content you want.',
      }, {
        fontSize: '14px',
        color: '#6b7280',
      }),
    ],
  },
  hero: {
    label: 'Hero Section',
    icon: 'LuLayoutTemplate',
    category: 'sections',
    description: 'A hero banner section',
    defaultProps: {},
    defaultStyles: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      padding: '80px 40px',
      minHeight: '400px',
      backgroundColor: '#1e293b',
      width: '100%',
    },
    defaultChildren: () => [
      createComponent('heading', { content: 'Welcome to Our Site', level: 'h1' }, {
        fontSize: '48px',
        fontWeight: '800',
        color: '#ffffff',
        marginBottom: '16px',
      }),
      createComponent('paragraph', {
        content: 'Build something amazing with our powerful visual editor.',
      }, {
        fontSize: '20px',
        color: '#94a3b8',
        marginBottom: '32px',
        maxWidth: '600px',
      }),
      createComponent('button', { content: 'Get Started' }, {
        padding: '16px 32px',
        backgroundColor: '#3b82f6',
        color: '#ffffff',
        borderRadius: '8px',
        fontSize: '18px',
        fontWeight: '600',
        border: 'none',
        cursor: 'pointer',
      }),
    ],
  },
  navbar: {
    label: 'Navbar',
    icon: 'FiMenu',
    category: 'sections',
    description: 'A navigation bar',
    defaultProps: {},
    defaultStyles: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '16px 32px',
      backgroundColor: '#ffffff',
      borderBottom: '1px solid #e5e7eb',
      width: '100%',
    },
    defaultChildren: () => [
      createComponent('text', { content: 'Brand' }, {
        fontSize: '20px',
        fontWeight: '700',
        color: '#111827',
      }),
      createComponent('flex', {}, {
        display: 'flex',
        gap: '24px',
        alignItems: 'center',
      }),
    ],
  },
  footer: {
    label: 'Footer',
    icon: 'FiAlignJustify',
    category: 'sections',
    description: 'A page footer section',
    defaultProps: {},
    defaultStyles: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '40px 32px',
      backgroundColor: '#1e293b',
      color: '#94a3b8',
      width: '100%',
    },
    defaultChildren: () => [
      createComponent('text', { content: '© 2024 Your Company. All rights reserved.' }, {
        fontSize: '14px',
        color: '#94a3b8',
      }),
    ],
  },
  form: {
    label: 'Form',
    icon: 'FiClipboard',
    category: 'form',
    description: 'A form container',
    defaultProps: {},
    defaultStyles: {
      display: 'flex',
      flexDirection: 'column',
      gap: '16px',
      padding: '24px',
      width: '100%',
      maxWidth: '500px',
    },
    defaultChildren: () => [
      createComponent('input', { placeholder: 'Your name', type: 'text', name: 'name' }, {}),
      createComponent('input', { placeholder: 'Your email', type: 'email', name: 'email' }, {}),
      createComponent('textarea', { placeholder: 'Your message', name: 'message' }, {}),
      createComponent('button', { content: 'Submit' }, {
        padding: '12px 24px',
        backgroundColor: '#3b82f6',
        color: '#ffffff',
        borderRadius: '8px',
        border: 'none',
        cursor: 'pointer',
        fontWeight: '600',
      }),
    ],
  },
  list: {
    label: 'List',
    icon: 'FiList',
    category: 'basic',
    description: 'An unordered list',
    defaultProps: {
      items: ['List item 1', 'List item 2', 'List item 3'],
      ordered: false,
    },
    defaultStyles: {
      fontSize: '16px',
      color: '#333333',
      paddingLeft: '20px',
      lineHeight: '1.8',
    },
  },
  badge: {
    label: 'Badge',
    icon: 'FiTag',
    category: 'basic',
    description: 'A small badge/tag element',
    defaultProps: { content: 'Badge' },
    defaultStyles: {
      display: 'inline-block',
      padding: '4px 12px',
      backgroundColor: '#dbeafe',
      color: '#1d4ed8',
      borderRadius: '9999px',
      fontSize: '12px',
      fontWeight: '600',
    },
  },
  avatar: {
    label: 'Avatar',
    icon: 'FiUser',
    category: 'basic',
    description: 'A circular avatar image',
    defaultProps: {
      src: 'https://placehold.co/100x100/e2e8f0/64748b?text=A',
      alt: 'Avatar',
    },
    defaultStyles: {
      width: '48px',
      height: '48px',
      borderRadius: '9999px',
      overflow: 'hidden',
    },
  },
  accordion: {
    label: 'Accordion',
    icon: 'LuListCollapse',
    category: 'advanced',
    description: 'Collapsible content sections',
    defaultProps: {
      items: [
        { title: 'Section 1', content: 'Content for section 1' },
        { title: 'Section 2', content: 'Content for section 2' },
        { title: 'Section 3', content: 'Content for section 3' },
      ],
    },
    defaultStyles: {
      width: '100%',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      overflow: 'hidden',
    },
  },
  tabs: {
    label: 'Tabs',
    icon: 'LuLayoutPanelTop',
    category: 'advanced',
    description: 'Tabbed content panels',
    defaultProps: {
      tabs: [
        { label: 'Tab 1', content: 'Content for tab 1' },
        { label: 'Tab 2', content: 'Content for tab 2' },
        { label: 'Tab 3', content: 'Content for tab 3' },
      ],
    },
    defaultStyles: {
      width: '100%',
    },
  },
  modal: {
    label: 'Modal',
    icon: 'FiMaximize',
    category: 'advanced',
    description: 'A modal/dialog component',
    defaultProps: { title: 'Modal Title' },
    defaultStyles: {
      padding: '24px',
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      boxShadow: '0 25px 50px rgba(0,0,0,0.25)',
      maxWidth: '500px',
      width: '100%',
    },
  },
  carousel: {
    label: 'Carousel',
    icon: 'LuGalleryHorizontal',
    category: 'advanced',
    description: 'An image/content carousel',
    defaultProps: {
      images: [
        'https://placehold.co/800x400/3b82f6/ffffff?text=Slide+1',
        'https://placehold.co/800x400/10b981/ffffff?text=Slide+2',
        'https://placehold.co/800x400/f59e0b/ffffff?text=Slide+3',
      ],
    },
    defaultStyles: {
      width: '100%',
      maxWidth: '800px',
      borderRadius: '8px',
      overflow: 'hidden',
    },
  },
  code: {
    label: 'Code Block',
    icon: 'FiCode',
    category: 'basic',
    description: 'A formatted code block',
    defaultProps: {
      content: 'const greeting = "Hello World";\nconsole.log(greeting);',
      language: 'javascript',
    },
    defaultStyles: {
      padding: '16px',
      backgroundColor: '#1e293b',
      color: '#e2e8f0',
      borderRadius: '8px',
      fontSize: '14px',
      fontFamily: 'monospace',
      overflow: 'auto',
      width: '100%',
      whiteSpace: 'pre-wrap',
    },
  },
  table: {
    label: 'Table',
    icon: 'FiGrid',
    category: 'advanced',
    description: 'A data table',
    defaultProps: {
      headers: ['Name', 'Email', 'Role'],
      rows: [
        ['John Doe', 'john@example.com', 'Admin'],
        ['Jane Smith', 'jane@example.com', 'Editor'],
        ['Bob Wilson', 'bob@example.com', 'Viewer'],
      ],
    },
    defaultStyles: {
      width: '100%',
      borderRadius: '8px',
      overflow: 'hidden',
      border: '1px solid #e5e7eb',
    },
  },
  'custom-html': {
    label: 'Custom HTML',
    icon: 'LuFileCode',
    category: 'advanced',
    description: 'Raw HTML content',
    defaultProps: {
      html: '<div style="padding: 20px; background: #f0f0f0; border-radius: 8px;">Custom HTML content</div>',
    },
    defaultStyles: {
      width: '100%',
    },
  },
};

export function createComponent(
  type: ComponentType,
  propsOverride: Record<string, unknown> = {},
  stylesOverride: ComponentStyle = {},
  parentId: string | null = null
): EditorComponent {
  const def = componentDefinitions[type];
  const id = uuidv4();
  const children = def.defaultChildren ? def.defaultChildren().map(c => ({ ...c, parentId: id })) : [];

  return {
    id,
    type,
    label: def.label,
    props: { ...def.defaultProps, ...propsOverride },
    styles: { ...def.defaultStyles, ...stylesOverride },
    children,
    parentId,
  };
}

export const componentCategories = [
  { id: 'layout', label: 'Layout', icon: 'FiLayout' },
  { id: 'basic', label: 'Basic', icon: 'FiType' },
  { id: 'form', label: 'Forms', icon: 'FiEdit3' },
  { id: 'media', label: 'Media', icon: 'FiImage' },
  { id: 'advanced', label: 'Advanced', icon: 'FiSettings' },
  { id: 'sections', label: 'Sections', icon: 'FiLayers' },
] as const;
