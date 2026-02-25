import React, { useState, useRef } from 'react';
import { useAuthStore } from '../store/authStore';
import { useEditorStore } from '../store/editorStore';
import { useTranslation } from '../i18n';
import {
  FiPlus, FiTrash2, FiDownload, FiUpload, FiSearch,
  FiLogOut, FiUser, FiStar, FiFile, FiGrid, FiClock,
} from 'react-icons/fi';
import type { Project } from '../types/editor';

export const Dashboard: React.FC = () => {
  const t = useTranslation();
  const { user, projects, logout, setView, deleteProjectMeta, addProjectMeta, canCreateProject } = useAuthStore();
  const { loadProject } = useEditorStore();

  const [showNewProject, setShowNewProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredProjects = projects.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateProject = () => {
    if (!newProjectName.trim()) return;
    if (!canCreateProject()) return;

    const id = crypto.randomUUID ? crypto.randomUUID() : Date.now().toString();
    const now = new Date().toISOString();

    const newProject: Project = {
      id,
      name: newProjectName.trim(),
      pages: [{
        id: crypto.randomUUID ? crypto.randomUUID() : (Date.now() + 1).toString(),
        name: 'الرئيسية',
        path: '/',
        components: [],
        meta: { title: 'الرئيسية', description: '' },
      }],
      globalStyles: `/* التنسيقات العامة */\n* {\n  box-sizing: border-box;\n  margin: 0;\n  padding: 0;\n}\n\nbody {\n  font-family: 'Tajawal', -apple-system, BlinkMacSystemFont, sans-serif;\n  direction: rtl;\n}\n`,
      assets: [],
      settings: {
        primaryColor: '#3b82f6',
        secondaryColor: '#10b981',
        fontFamily: 'Tajawal, sans-serif',
        breakpoints: { mobile: 375, tablet: 768, desktop: 1280 },
      },
      createdAt: now,
      updatedAt: now,
    };

    // Save project data
    localStorage.setItem(`project-${id}`, JSON.stringify(newProject));

    // Add to projects list
    addProjectMeta({
      id,
      name: newProjectName.trim(),
      updatedAt: now,
      pageCount: 1,
      componentCount: 0,
    });

    // Open the project
    loadProject(newProject);
    setView('editor');
    setShowNewProject(false);
    setNewProjectName('');
  };

  const handleOpenProject = (projectId: string) => {
    const stored = localStorage.getItem(`project-${projectId}`);
    if (stored) {
      try {
        const project = JSON.parse(stored);
        loadProject(project);
        setView('editor');
      } catch {
        // corrupted data
      }
    }
  };

  const handleImportProject = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const project = JSON.parse(ev.target?.result as string) as Project;
        if (!project.id || !project.pages) {
          alert('ملف المشروع غير صالح');
          return;
        }

        // Give it a new ID to avoid conflicts
        const newId = crypto.randomUUID ? crypto.randomUUID() : Date.now().toString();
        project.id = newId;
        project.updatedAt = new Date().toISOString();

        localStorage.setItem(`project-${newId}`, JSON.stringify(project));
        addProjectMeta({
          id: newId,
          name: project.name,
          updatedAt: project.updatedAt,
          pageCount: project.pages.length,
          componentCount: project.pages.reduce((acc, p) => acc + countComponents(p.components), 0),
        });
      } catch {
        alert('حدث خطأ أثناء استيراد المشروع');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportProject = (projectId: string) => {
    const stored = localStorage.getItem(`project-${projectId}`);
    if (!stored) return;

    const project = JSON.parse(stored);
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.name || 'project'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteProject = () => {
    if (deleteId) {
      deleteProjectMeta(deleteId);
      setDeleteId(null);
    }
  };

  const planLabels: Record<string, string> = {
    free: t.dashboard.free,
    pro: t.dashboard.pro,
    enterprise: t.dashboard.enterprise,
  };

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white" dir="rtl">
      {/* Top bar */}
      <div className="border-b border-[#2a2a4a] bg-[#0f0f1a]">
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center text-lg font-bold">
              R
            </div>
            <div>
              <h1 className="text-lg font-bold">{t.appName}</h1>
              <p className="text-sm text-gray-500">{t.dashboard.title}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Plan badge */}
            <div className="flex items-center gap-2 bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl px-4 py-2">
              <FiStar className="text-yellow-400" size={16} />
              <span className="text-sm text-gray-300">
                {t.dashboard.plan}: <span className="text-white font-semibold">{planLabels[user?.plan || 'free']}</span>
              </span>
              {user?.plan === 'free' && (
                <button
                  className="text-xs text-blue-400 hover:text-blue-300 font-semibold mr-2"
                  onClick={() => setView('landing')}
                >
                  {t.dashboard.upgrade}
                </button>
              )}
            </div>

            {/* User */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#2a2a4a] rounded-full flex items-center justify-center">
                <FiUser size={18} className="text-gray-400" />
              </div>
              <div>
                <p className="text-sm font-medium">{user?.name}</p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>
            </div>

            <button
              className="p-2.5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
              onClick={logout}
              title={t.dashboard.logout}
            >
              <FiLogOut size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-8 py-8">
        {/* Actions bar */}
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold">{t.dashboard.welcome}، {user?.name}</h2>
          <div className="flex items-center gap-3">
            <div className="relative">
              <FiSearch className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input
                type="text"
                placeholder={t.dashboard.search}
                className="bg-[#1a1a2e] text-white text-base pr-12 pl-4 py-3 rounded-xl border border-[#2a2a4a] focus:border-blue-500 outline-none w-72 transition-colors"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <button
              className="flex items-center gap-2 bg-[#1a1a2e] text-gray-300 hover:text-white px-5 py-3 rounded-xl border border-[#2a2a4a] hover:border-[#3a3a5a] text-base transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              <FiUpload size={18} />
              {t.dashboard.importProject}
            </button>
            <input ref={fileInputRef} type="file" accept=".json" className="hidden" onChange={handleImportProject} />

            <button
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl text-base font-bold transition-colors"
              onClick={() => setShowNewProject(true)}
              disabled={!canCreateProject()}
            >
              <FiPlus size={18} />
              {t.dashboard.newProject}
            </button>
          </div>
        </div>

        {/* New project form */}
        {showNewProject && (
          <div className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-2xl p-6 mb-8 flex items-end gap-4">
            <div className="flex-1">
              <label className="block text-sm text-gray-400 mb-2 font-medium">{t.dashboard.projectName}</label>
              <input
                type="text"
                className="w-full bg-[#0f0f1a] text-white text-lg px-4 py-3.5 rounded-xl border border-[#3a3a5a] focus:border-blue-500 outline-none transition-colors"
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreateProject()}
                autoFocus
                placeholder="اسم مشروعك الجديد..."
              />
            </div>
            <button
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3.5 rounded-xl text-base font-bold transition-colors"
              onClick={handleCreateProject}
            >
              {t.dashboard.create}
            </button>
            <button
              className="bg-[#2a2a4a] hover:bg-[#3a3a5a] text-gray-300 px-6 py-3.5 rounded-xl text-base transition-colors"
              onClick={() => { setShowNewProject(false); setNewProjectName(''); }}
            >
              {t.dashboard.cancel}
            </button>
          </div>
        )}

        {/* Project limit notice */}
        {!canCreateProject() && (
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-2xl p-5 mb-8 flex items-center justify-between">
            <p className="text-base text-yellow-400">
              وصلت للحد الأقصى من المشاريع في خطتك الحالية ({useAuthStore.getState().getProjectLimit()} مشروع)
            </p>
            <button
              className="bg-yellow-500 hover:bg-yellow-600 text-black px-6 py-2.5 rounded-xl text-sm font-bold transition-colors"
              onClick={() => setView('landing')}
            >
              {t.dashboard.upgrade}
            </button>
          </div>
        )}

        {/* Projects grid */}
        {filteredProjects.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-24 h-24 mx-auto mb-6 bg-[#1a1a2e] rounded-3xl flex items-center justify-center">
              <FiGrid size={40} className="text-gray-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-400 mb-3">{t.dashboard.noProjects}</h3>
            <p className="text-base text-gray-500 mb-8">{t.dashboard.noProjectsDesc}</p>
            <button
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3.5 rounded-xl text-base font-bold transition-colors"
              onClick={() => setShowNewProject(true)}
            >
              <FiPlus className="inline-block ml-2" size={18} />
              {t.dashboard.newProject}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer"
                onClick={() => handleOpenProject(project.id)}
              >
                {/* Preview area */}
                <div className="h-40 bg-[#0f0f1a] flex items-center justify-center border-b border-[#2a2a4a]">
                  <div className="text-center">
                    <FiFile size={32} className="text-gray-600 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">{project.pageCount} {t.dashboard.pages}</p>
                  </div>
                </div>

                {/* Info */}
                <div className="p-5">
                  <h3 className="text-lg font-bold mb-2 group-hover:text-blue-400 transition-colors">
                    {project.name}
                  </h3>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span className="flex items-center gap-1.5">
                      <FiClock size={14} />
                      {t.dashboard.lastEdited}: {formatDate(project.updatedAt)}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 mt-4 pt-4 border-t border-[#2a2a4a]">
                    <button
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl text-sm font-bold transition-colors"
                      onClick={(e) => { e.stopPropagation(); handleOpenProject(project.id); }}
                    >
                      {t.dashboard.openProject}
                    </button>
                    <button
                      className="p-2.5 text-gray-500 hover:text-white hover:bg-[#2a2a4a] rounded-xl transition-colors"
                      onClick={(e) => { e.stopPropagation(); handleExportProject(project.id); }}
                      title={t.dashboard.exportProject}
                    >
                      <FiDownload size={16} />
                    </button>
                    <button
                      className="p-2.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
                      onClick={(e) => { e.stopPropagation(); setDeleteId(project.id); }}
                      title={t.dashboard.deleteProject}
                    >
                      <FiTrash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={() => setDeleteId(null)}>
          <div className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-2xl p-8 max-w-sm w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-bold mb-4">{t.dashboard.deleteProject}</h3>
            <p className="text-base text-gray-400 mb-6">{t.dashboard.confirmDelete}</p>
            <div className="flex gap-3">
              <button
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl text-base font-bold transition-colors"
                onClick={handleDeleteProject}
              >
                {t.dashboard.deleteConfirm}
              </button>
              <button
                className="flex-1 bg-[#2a2a4a] hover:bg-[#3a3a5a] text-gray-300 py-3 rounded-xl text-base transition-colors"
                onClick={() => setDeleteId(null)}
              >
                {t.dashboard.cancel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function countComponents(components: any[]): number {
  let count = 0;
  for (const comp of components) {
    count++;
    if (comp.children) count += countComponents(comp.children);
  }
  return count;
}

function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'الآن';
    if (minutes < 60) return `قبل ${minutes} دقيقة`;
    if (hours < 24) return `قبل ${hours} ساعة`;
    if (days < 7) return `قبل ${days} يوم`;
    return date.toLocaleDateString('ar-SA');
  } catch {
    return dateStr;
  }
}
