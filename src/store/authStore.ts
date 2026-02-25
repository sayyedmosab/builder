import { create } from 'zustand';

export type SubscriptionPlan = 'free' | 'pro' | 'enterprise';
export type AppView = 'landing' | 'login' | 'signup' | 'dashboard' | 'editor';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  plan: SubscriptionPlan;
  createdAt: string;
}

interface ProjectMeta {
  id: string;
  name: string;
  updatedAt: string;
  pageCount: number;
  componentCount: number;
}

interface AuthState {
  // Navigation
  currentView: AppView;
  setView: (view: AppView) => void;

  // User
  user: UserProfile | null;
  isLoggedIn: boolean;

  // Projects list
  projects: ProjectMeta[];

  // Actions
  login: (email: string, password: string) => void;
  signup: (name: string, email: string, password: string) => void;
  logout: () => void;
  loadProjects: () => void;
  deleteProjectMeta: (id: string) => void;
  addProjectMeta: (meta: ProjectMeta) => void;
  updateProjectMeta: (id: string, updates: Partial<ProjectMeta>) => void;
  canCreateProject: () => boolean;
  getProjectLimit: () => number;
}

function getStoredUser(): UserProfile | null {
  try {
    const stored = localStorage.getItem('rf-user');
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

function getStoredProjects(): ProjectMeta[] {
  try {
    const stored = localStorage.getItem('rf-projects');
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export const useAuthStore = create<AuthState>((set, get) => {
  const storedUser = getStoredUser();

  return {
    currentView: storedUser ? 'dashboard' : 'landing',
    user: storedUser,
    isLoggedIn: !!storedUser,
    projects: storedUser ? getStoredProjects() : [],

    setView: (view) => set({ currentView: view }),

    login: (email, _password) => {
      // Frontend-only auth simulation
      const user: UserProfile = {
        id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
        name: email.split('@')[0],
        email,
        plan: 'free',
        createdAt: new Date().toISOString(),
      };

      // Check if user existed before
      const storedUser = localStorage.getItem(`rf-user-${email}`);
      if (storedUser) {
        const parsed = JSON.parse(storedUser);
        user.name = parsed.name;
        user.plan = parsed.plan;
        user.createdAt = parsed.createdAt;
        user.id = parsed.id;
      }

      localStorage.setItem('rf-user', JSON.stringify(user));
      localStorage.setItem(`rf-user-${email}`, JSON.stringify(user));

      const projects = getStoredProjects();
      set({ user, isLoggedIn: true, currentView: 'dashboard', projects });
    },

    signup: (name, email, _password) => {
      const user: UserProfile = {
        id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
        name,
        email,
        plan: 'free',
        createdAt: new Date().toISOString(),
      };

      localStorage.setItem('rf-user', JSON.stringify(user));
      localStorage.setItem(`rf-user-${email}`, JSON.stringify(user));

      set({ user, isLoggedIn: true, currentView: 'dashboard', projects: [] });
    },

    logout: () => {
      localStorage.removeItem('rf-user');
      set({ user: null, isLoggedIn: false, currentView: 'landing', projects: [] });
    },

    loadProjects: () => {
      const projects = getStoredProjects();
      set({ projects });
    },

    deleteProjectMeta: (id) => {
      const projects = get().projects.filter((p) => p.id !== id);
      localStorage.setItem('rf-projects', JSON.stringify(projects));
      localStorage.removeItem(`project-${id}`);
      set({ projects });
    },

    addProjectMeta: (meta) => {
      const projects = [...get().projects, meta];
      localStorage.setItem('rf-projects', JSON.stringify(projects));
      set({ projects });
    },

    updateProjectMeta: (id, updates) => {
      const projects = get().projects.map((p) =>
        p.id === id ? { ...p, ...updates } : p
      );
      localStorage.setItem('rf-projects', JSON.stringify(projects));
      set({ projects });
    },

    canCreateProject: () => {
      const { projects } = get();
      const limit = get().getProjectLimit();
      if (limit === -1) return true;
      return projects.length < limit;
    },

    getProjectLimit: () => {
      const plan = get().user?.plan || 'free';
      if (plan === 'free') return 1;
      if (plan === 'pro') return -1; // unlimited
      return -1; // enterprise: unlimited
    },
  };
});
