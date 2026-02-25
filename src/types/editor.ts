export interface ComponentStyle {
  // Layout
  display?: string;
  flexDirection?: string;
  justifyContent?: string;
  alignItems?: string;
  flexWrap?: string;
  gap?: string;
  gridTemplateColumns?: string;
  gridTemplateRows?: string;

  // Sizing
  width?: string;
  height?: string;
  minWidth?: string;
  minHeight?: string;
  maxWidth?: string;
  maxHeight?: string;

  // Spacing
  padding?: string;
  paddingTop?: string;
  paddingRight?: string;
  paddingBottom?: string;
  paddingLeft?: string;
  margin?: string;
  marginTop?: string;
  marginRight?: string;
  marginBottom?: string;
  marginLeft?: string;

  // Typography
  fontSize?: string;
  fontWeight?: string;
  fontFamily?: string;
  lineHeight?: string;
  letterSpacing?: string;
  textAlign?: string;
  textDecoration?: string;
  textTransform?: string;
  color?: string;

  // Background
  backgroundColor?: string;
  backgroundImage?: string;
  backgroundSize?: string;
  backgroundPosition?: string;
  backgroundRepeat?: string;

  // Border
  border?: string;
  borderWidth?: string;
  borderStyle?: string;
  borderColor?: string;
  borderRadius?: string;
  borderTop?: string;
  borderRight?: string;
  borderBottom?: string;
  borderLeft?: string;

  // Effects
  opacity?: string;
  boxShadow?: string;
  overflow?: string;
  cursor?: string;
  transition?: string;
  transform?: string;

  // Position
  position?: string;
  top?: string;
  right?: string;
  bottom?: string;
  left?: string;
  zIndex?: string;

  // Custom
  [key: string]: string | undefined;
}

export interface EditorComponent {
  id: string;
  type: ComponentType;
  label: string;
  props: Record<string, unknown>;
  styles: ComponentStyle;
  children: EditorComponent[];
  parentId: string | null;
  isLocked?: boolean;
  isHidden?: boolean;
}

export type ComponentType =
  | 'container'
  | 'text'
  | 'heading'
  | 'paragraph'
  | 'button'
  | 'image'
  | 'link'
  | 'input'
  | 'textarea'
  | 'select'
  | 'video'
  | 'divider'
  | 'spacer'
  | 'icon'
  | 'card'
  | 'hero'
  | 'navbar'
  | 'footer'
  | 'grid'
  | 'flex'
  | 'form'
  | 'list'
  | 'badge'
  | 'avatar'
  | 'accordion'
  | 'tabs'
  | 'modal'
  | 'carousel'
  | 'code'
  | 'table'
  | 'custom-html';

export interface Page {
  id: string;
  name: string;
  path: string;
  components: EditorComponent[];
  meta: {
    title: string;
    description: string;
  };
}

export interface Project {
  id: string;
  name: string;
  pages: Page[];
  globalStyles: string;
  assets: Asset[];
  settings: ProjectSettings;
  createdAt: string;
  updatedAt: string;
}

export interface Asset {
  id: string;
  name: string;
  url: string;
  type: 'image' | 'video' | 'font' | 'other';
  size?: number;
}

export interface ProjectSettings {
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  breakpoints: {
    mobile: number;
    tablet: number;
    desktop: number;
  };
}

export interface HistoryEntry {
  timestamp: number;
  description: string;
  pages: Page[];
}

export type ViewportSize = 'desktop' | 'tablet' | 'mobile';

export interface DragItem {
  type: 'new-component' | 'existing-component';
  componentType?: ComponentType;
  componentId?: string;
}

export interface OAuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number; // Unix timestamp in ms
}

export interface LLMConfig {
  provider: 'anthropic' | 'openai' | 'custom';
  authMethod: 'apiKey' | 'oauth' | 'oauthToken';
  apiKey: string;
  model: string;
  baseUrl?: string;
  oauthTokens?: OAuthTokens;
}

export interface AIMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}
