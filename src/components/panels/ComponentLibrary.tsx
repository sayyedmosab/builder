import React, { useState } from 'react';
import { useEditorStore } from '../../store/editorStore';
import { useTranslation } from '../../i18n';
import { componentDefinitions, componentCategories } from '../../utils/componentDefaults';
import { CONTAINER_TYPES } from '../../utils/constants';
import type { ComponentType } from '../../types/editor';
import {
  FiBox, FiType, FiHash, FiAlignLeft, FiImage, FiLink,
  FiEdit3, FiFileText, FiVideo, FiMinus, FiMaximize2,
  FiStar, FiSquare, FiMenu, FiAlignJustify, FiColumns,
  FiGrid, FiClipboard, FiList, FiTag, FiUser,
  FiMaximize, FiCode, FiSearch, FiSettings, FiChevronDown,
} from 'react-icons/fi';
import {
  LuRectangleHorizontal, LuSquareDashed, LuGalleryHorizontal,
  LuListCollapse, LuLayoutPanelTop, LuFileCode, LuLayoutTemplate,
} from 'react-icons/lu';

const iconMap: Record<string, React.ReactNode> = {
  FiBox: <FiBox size={20} />,
  FiType: <FiType size={20} />,
  FiHash: <FiHash size={20} />,
  FiAlignLeft: <FiAlignLeft size={20} />,
  LuRectangleHorizontal: <LuRectangleHorizontal size={20} />,
  FiImage: <FiImage size={20} />,
  FiLink: <FiLink size={20} />,
  FiEdit3: <FiEdit3 size={20} />,
  FiFileText: <FiFileText size={20} />,
  LuListCollapse: <LuListCollapse size={20} />,
  FiVideo: <FiVideo size={20} />,
  FiMinus: <FiMinus size={20} />,
  FiMaximize2: <FiMaximize2 size={20} />,
  FiStar: <FiStar size={20} />,
  FiSquare: <FiSquare size={20} />,
  LuLayoutTemplate: <LuLayoutTemplate size={20} />,
  FiMenu: <FiMenu size={20} />,
  FiAlignJustify: <FiAlignJustify size={20} />,
  FiColumns: <FiColumns size={20} />,
  FiGrid: <FiGrid size={20} />,
  FiClipboard: <FiClipboard size={20} />,
  FiList: <FiList size={20} />,
  FiTag: <FiTag size={20} />,
  FiUser: <FiUser size={20} />,
  LuLayoutPanelTop: <LuLayoutPanelTop size={20} />,
  FiMaximize: <FiMaximize size={20} />,
  LuGalleryHorizontal: <LuGalleryHorizontal size={20} />,
  FiCode: <FiCode size={20} />,
  LuFileCode: <LuFileCode size={20} />,
  FiSettings: <FiSettings size={20} />,
  LuSquareDashed: <LuSquareDashed size={20} />,
  FiChevronDown: <FiChevronDown size={20} />,
};

const componentNameMap: Record<string, string> = {
  container: 'حاوية',
  flex: 'صف مرن',
  grid: 'شبكة',
  text: 'نص',
  heading: 'عنوان',
  paragraph: 'فقرة',
  button: 'زر',
  image: 'صورة',
  link: 'رابط',
  input: 'حقل إدخال',
  textarea: 'منطقة نص',
  select: 'قائمة منسدلة',
  video: 'فيديو',
  divider: 'فاصل',
  spacer: 'مسافة',
  icon: 'أيقونة',
  card: 'بطاقة',
  hero: 'قسم رئيسي',
  navbar: 'شريط تنقل',
  footer: 'ذيل الصفحة',
  form: 'نموذج',
  list: 'قائمة',
  badge: 'شارة',
  avatar: 'صورة شخصية',
  accordion: 'أكورديون',
  tabs: 'تبويبات',
  modal: 'نافذة منبثقة',
  carousel: 'عرض شرائح',
  code: 'كود',
  table: 'جدول',
  'custom-html': 'HTML مخصص',
};

const categoryNameMap: Record<string, string> = {
  layout: 'التخطيط',
  basic: 'أساسي',
  form: 'النماذج',
  media: 'الوسائط',
  advanced: 'متقدم',
  sections: 'الأقسام',
};

export const ComponentLibrary: React.FC = () => {
  const t = useTranslation();
  const { addComponent, selectedComponentId, getSelectedComponent } = useEditorStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const filteredComponents = Object.entries(componentDefinitions).filter(([type, def]) => {
    const arName = componentNameMap[type] || def.label;
    const matchesSearch =
      !searchTerm ||
      arName.includes(searchTerm) ||
      def.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
      def.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !activeCategory || def.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const handleAdd = (type: ComponentType) => {
    const selected = getSelectedComponent();
    const parentId = selected && CONTAINER_TYPES.includes(selected.type as any) ? selectedComponentId : null;
    addComponent(type, parentId);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-3" style={{ borderBottom: '1px solid var(--color-border-subtle)' }}>
        <div className="relative">
          <FiSearch
            className="absolute left-3 top-1/2 -translate-y-1/2"
            size={14}
            style={{ color: 'var(--color-text-tertiary)' }}
          />
          <input
            type="text"
            placeholder={t.componentLib.search}
            className="w-full text-xs pl-9 pr-3 py-2 rounded-lg outline-none"
            style={{
              background: 'rgba(255,255,255,0.05)',
              color: 'var(--color-text-primary)',
              border: '1px solid var(--color-border-default)',
              transition: 'border-color 120ms ease, background 120ms ease, box-shadow 120ms ease',
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = 'rgba(99,102,241,0.5)';
              e.currentTarget.style.background = 'rgba(255,255,255,0.07)';
              e.currentTarget.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.1)';
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = 'var(--color-border-default)';
              e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
              e.currentTarget.style.boxShadow = 'none';
            }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-1 p-3" style={{ borderBottom: '1px solid var(--color-border-subtle)' }}>
        <CategoryChip
          label={t.componentLib.all}
          active={activeCategory === null}
          onClick={() => setActiveCategory(null)}
        />
        {componentCategories.map((cat) => (
          <CategoryChip
            key={cat.id}
            label={categoryNameMap[cat.id] || cat.label}
            active={activeCategory === cat.id}
            onClick={() => setActiveCategory(cat.id === activeCategory ? null : cat.id)}
          />
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {activeCategory && (
          <div className="section-header mb-2 px-1">
            {categoryNameMap[activeCategory] || activeCategory}
          </div>
        )}
        <div className="grid grid-cols-2 gap-2">
          {filteredComponents.map(([type, def]) => (
            <button
              key={type}
              className="comp-btn flex flex-col items-center gap-2 p-3 rounded-xl cursor-grab active:cursor-grabbing group"
              style={{
                background: 'var(--color-surface-3)',
                border: '1px solid transparent',
              }}
              onClick={() => handleAdd(type as ComponentType)}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('component-type', type);
                e.dataTransfer.effectAllowed = 'copy';
              }}
              title={def.description}
            >
              <div style={{ color: 'var(--color-icon-default)' }} className="group-hover:!text-indigo-400 transition-colors duration-100">
                {iconMap[def.icon] || <FiBox size={20} />}
              </div>
              <span
                className="text-center leading-tight group-hover:!text-white transition-colors duration-100"
                style={{ fontSize: '11px', fontWeight: 500, color: 'var(--color-text-secondary)' }}
              >
                {componentNameMap[type] || def.label}
              </span>
            </button>
          ))}
        </div>

        {filteredComponents.length === 0 && (
          <div className="text-center py-8" style={{ color: 'var(--color-text-tertiary)', fontSize: '12px' }}>
            {t.componentLib.noResults}
          </div>
        )}
      </div>
    </div>
  );
};

const CategoryChip: React.FC<{ label: string; active: boolean; onClick: () => void }> = ({
  label,
  active,
  onClick,
}) => (
  <button
    className="rounded-full transition-all duration-100"
    style={{
      padding: '3px 10px',
      fontSize: '11px',
      fontWeight: 500,
      color: active ? 'rgba(139,143,255,1)' : 'var(--color-text-secondary)',
      background: active ? 'var(--color-accent-subtle)' : 'transparent',
      border: active ? '1px solid rgba(99,102,241,0.3)' : '1px solid transparent',
    }}
    onClick={onClick}
  >
    {label}
  </button>
);
