import React, { useState } from 'react';
import { useEditorStore } from '../../store/editorStore';
import { useTranslation } from '../../i18n';
import { componentDefinitions, componentCategories } from '../../utils/componentDefaults';
import { CONTAINER_TYPES } from '../../utils/constants';
import type { ComponentType } from '../../types/editor';
import {
  FiBox, FiType, FiHash, FiAlignLeft, FiMousePointer, FiImage, FiLink,
  FiEdit3, FiFileText, FiChevronDown, FiVideo, FiMinus, FiMaximize2,
  FiStar, FiSquare, FiLayout, FiMenu, FiAlignJustify, FiColumns,
  FiGrid, FiClipboard, FiList, FiTag, FiUser, FiFolder, FiMaximize,
  FiLayers, FiCode, FiSearch, FiSettings,
} from 'react-icons/fi';

const iconMap: Record<string, React.ReactNode> = {
  FiBox: <FiBox size={18} />,
  FiType: <FiType size={18} />,
  FiHash: <FiHash size={18} />,
  FiAlignLeft: <FiAlignLeft size={18} />,
  FiMousePointer: <FiMousePointer size={18} />,
  FiImage: <FiImage size={18} />,
  FiLink: <FiLink size={18} />,
  FiEdit3: <FiEdit3 size={18} />,
  FiFileText: <FiFileText size={18} />,
  FiChevronDown: <FiChevronDown size={18} />,
  FiVideo: <FiVideo size={18} />,
  FiMinus: <FiMinus size={18} />,
  FiMaximize2: <FiMaximize2 size={18} />,
  FiStar: <FiStar size={18} />,
  FiSquare: <FiSquare size={18} />,
  FiLayout: <FiLayout size={18} />,
  FiMenu: <FiMenu size={18} />,
  FiAlignJustify: <FiAlignJustify size={18} />,
  FiColumns: <FiColumns size={18} />,
  FiGrid: <FiGrid size={18} />,
  FiClipboard: <FiClipboard size={18} />,
  FiList: <FiList size={18} />,
  FiTag: <FiTag size={18} />,
  FiUser: <FiUser size={18} />,
  FiFolder: <FiFolder size={18} />,
  FiMaximize: <FiMaximize size={18} />,
  FiLayers: <FiLayers size={18} />,
  FiCode: <FiCode size={18} />,
  FiSettings: <FiSettings size={18} />,
};

// Arabic names for component types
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
      {/* Search */}
      <div className="p-3 border-b border-[#2a2a4a]">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
          <input
            type="text"
            placeholder={t.componentLib.search}
            className="w-full bg-[#2a2a4a] text-white text-sm pl-10 pr-3 py-2.5 rounded-lg outline-none border border-transparent focus:border-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Category tabs */}
      <div className="flex flex-wrap gap-1.5 p-3 border-b border-[#2a2a4a]">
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

      {/* Component grid */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="grid grid-cols-2 gap-2">
          {filteredComponents.map(([type, def]) => (
            <button
              key={type}
              className="flex flex-col items-center gap-2 p-3.5 rounded-xl bg-[#2a2a4a] hover:bg-[#3a3a5a] border border-transparent hover:border-blue-500/50 transition-all cursor-grab active:cursor-grabbing group"
              onClick={() => handleAdd(type as ComponentType)}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('component-type', type);
                e.dataTransfer.effectAllowed = 'copy';
              }}
              title={def.description}
            >
              <div className="text-gray-400 group-hover:text-blue-400 transition-colors">
                {iconMap[def.icon] || <FiBox size={18} />}
              </div>
              <span className="text-sm text-gray-300 group-hover:text-white text-center leading-tight">
                {componentNameMap[type] || def.label}
              </span>
            </button>
          ))}
        </div>

        {filteredComponents.length === 0 && (
          <div className="text-center text-gray-500 text-base py-8">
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
    className={`px-3 py-1.5 text-sm rounded-full transition-colors ${
      active
        ? 'bg-blue-600 text-white'
        : 'bg-[#2a2a4a] text-gray-400 hover:text-white hover:bg-[#3a3a5a]'
    }`}
    onClick={onClick}
  >
    {label}
  </button>
);
