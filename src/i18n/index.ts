import ar from './ar';
export type { Translations } from './ar';

// Simple translation hook - just returns Arabic translations
export function useTranslation() {
  return ar;
}

export default ar;
