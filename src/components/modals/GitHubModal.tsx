import React, { useState, useEffect } from 'react';
import { FiGithub, FiX, FiCheck, FiLoader, FiLock, FiGlobe, FiPlus, FiDownload, FiUpload } from 'react-icons/fi';
import { useTranslation } from '../../i18n';
import { useEditorStore } from '../../store/editorStore';
import {
  getGitHubToken, setGitHubToken, removeGitHubToken,
  getUser, listRepos, createRepo, pushFiles, pullRepoFiles,
  type GitHubUser, type GitHubRepo,
} from '../../utils/githubService';
import { generateFullReactProject } from '../../utils/reactProjectGenerator';
import toast from 'react-hot-toast';

type TabId = 'connect' | 'push' | 'pull';

export const GitHubModal: React.FC = () => {
  const t = useTranslation();
  const gh = t.github;
  const { project, toggleGitHubModal, importReactProject } = useEditorStore();

  const [activeTab, setActiveTab] = useState<TabId>('connect');
  const [token, setToken] = useState(getGitHubToken() || '');
  const [user, setUser] = useState<GitHubUser | null>(null);
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [newRepoName, setNewRepoName] = useState(
    project.name.toLowerCase().replace(/[^a-z0-9-]/g, '-')
  );
  const [newRepoDesc, setNewRepoDesc] = useState(`Built with ReactForge`);
  const [newRepoPrivate, setNewRepoPrivate] = useState(false);
  const [selectedRepo, setSelectedRepo] = useState('');
  const [pushLoading, setPushLoading] = useState(false);
  const [pullLoading, setPullLoading] = useState(false);
  const [createMode, setCreateMode] = useState(false);

  useEffect(() => {
    const savedToken = getGitHubToken();
    if (savedToken) {
      setToken(savedToken);
      loadUser(savedToken);
    }
  }, []);

  const loadUser = async (tkn?: string) => {
    const t = tkn || token;
    if (!t) return;
    setLoading(true);
    setError('');
    try {
      setGitHubToken(t);
      const u = await getUser();
      setUser(u);
      const r = await listRepos();
      setRepos(r);
      setActiveTab('push');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connection failed');
      removeGitHubToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = () => {
    removeGitHubToken();
    setUser(null);
    setToken('');
    setRepos([]);
    setActiveTab('connect');
  };

  const handlePush = async () => {
    if (!user) return;
    setPushLoading(true);
    try {
      let owner = user.login;
      let repoName = selectedRepo;

      if (createMode) {
        const newRepo = await createRepo(newRepoName, newRepoDesc, newRepoPrivate);
        owner = newRepo.full_name.split('/')[0];
        repoName = newRepo.name;
        setRepos((prev) => [newRepo, ...prev]);
        setCreateMode(false);
        setSelectedRepo(repoName);
      }

      if (!repoName) {
        toast.error(gh.selectRepo);
        setPushLoading(false);
        return;
      }

      const { files } = generateFullReactProject(project);
      await pushFiles(owner, repoName, files, `Update from ReactForge: ${project.name}`);
      toast.success(gh.pushSuccess);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : gh.pushError);
    } finally {
      setPushLoading(false);
    }
  };

  const handlePull = async () => {
    if (!user || !selectedRepo) return;
    setPullLoading(true);
    try {
      const files = await pullRepoFiles(user.login, selectedRepo);
      const pages: { id: string; name: string; path: string; components: never[]; meta: { title: string; description: string } }[] = [];
      let globalStyles = '';

      const { v4: uuidv4 } = await import('uuid');

      for (const [filePath, content] of Object.entries(files)) {
        if (filePath.endsWith('.css') && filePath.includes('index')) {
          globalStyles = content;
        }
        if (filePath.match(/src\/pages\/.*\.tsx$/)) {
          const pageName = filePath.replace('src/pages/', '').replace('.tsx', '');
          pages.push({
            id: uuidv4(),
            name: pageName,
            path: `/${pageName.toLowerCase()}`,
            components: [],
            meta: { title: pageName, description: '' },
          });
        }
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

      const { createEmptyProjectFileTree, setFile } = await import('../../types/projectFiles');
      let fileTree = createEmptyProjectFileTree();
      for (const [fp, content] of Object.entries(files)) {
        const lang = fp.endsWith('.tsx') ? 'tsx' as const
          : fp.endsWith('.ts') ? 'ts' as const
          : fp.endsWith('.css') ? 'css' as const
          : fp.endsWith('.html') ? 'html' as const
          : fp.endsWith('.json') ? 'json' as const
          : 'text' as const;
        fileTree = setFile(fileTree, fp, content, lang, false);
      }

      importReactProject({
        projectName: selectedRepo,
        pages,
        globalStyles,
        fileTree,
      });

      toast.success(gh.pullSuccess);
      toggleGitHubModal();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : gh.pullError);
    } finally {
      setPullLoading(false);
    }
  };

  const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: 'connect', label: gh.connect, icon: <FiGithub size={14} /> },
    { id: 'push', label: gh.push, icon: <FiUpload size={14} /> },
    { id: 'pull', label: gh.pull, icon: <FiDownload size={14} /> },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => e.target === e.currentTarget && toggleGitHubModal()}
    >
      <div
        className="w-full max-w-lg rounded-xl overflow-hidden animate-fadeIn"
        style={{
          background: 'var(--color-surface-1)',
          border: '1px solid var(--color-border-default)',
          boxShadow: '0 25px 50px rgba(0,0,0,0.5)',
        }}
      >
        <div
          className="flex items-center justify-between px-5 py-3.5"
          style={{ borderBottom: '1px solid var(--color-border-subtle)' }}
        >
          <div className="flex items-center gap-2.5">
            <FiGithub size={18} style={{ color: 'var(--color-accent)' }} />
            <span className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
              {gh.title}
            </span>
            {user && (
              <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'var(--color-accent-subtle)', color: 'var(--color-accent-hover)' }}>
                {user.login}
              </span>
            )}
          </div>
          <button
            onClick={toggleGitHubModal}
            className="p-1 rounded-md"
            style={{ color: 'var(--color-text-tertiary)' }}
          >
            <FiX size={16} />
          </button>
        </div>

        <div className="flex px-5 pt-3 gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-t-md transition-colors"
              style={{
                color: activeTab === tab.id ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                background: activeTab === tab.id ? 'var(--color-surface-3)' : 'transparent',
                borderBottom: activeTab === tab.id ? '2px solid var(--color-accent)' : '2px solid transparent',
              }}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-5" style={{ minHeight: 280 }}>
          {activeTab === 'connect' && (
            <div className="space-y-4">
              {user ? (
                <div className="space-y-3">
                  <div
                    className="flex items-center gap-3 p-3 rounded-lg"
                    style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border-subtle)' }}
                  >
                    <img src={user.avatar_url} alt="" className="w-10 h-10 rounded-full" />
                    <div>
                      <div className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
                        {user.name || user.login}
                      </div>
                      <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                        @{user.login}
                      </div>
                    </div>
                    <FiCheck className="mr-auto" size={16} style={{ color: '#22c55e' }} />
                  </div>
                  <button
                    onClick={handleDisconnect}
                    className="w-full py-2 rounded-lg text-xs font-medium"
                    style={{ background: 'var(--color-surface-3)', color: 'var(--color-text-secondary)' }}
                  >
                    {gh.disconnect}
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                    {gh.tokenDescription}
                  </p>
                  <input
                    type="password"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder={gh.tokenPlaceholder}
                    className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
                    style={{
                      background: 'var(--color-surface-3)',
                      color: 'var(--color-text-primary)',
                      border: '1px solid var(--color-border-default)',
                    }}
                    dir="ltr"
                  />
                  {error && (
                    <p className="text-xs text-red-400">{error}</p>
                  )}
                  <button
                    onClick={() => loadUser()}
                    disabled={!token || loading}
                    className="w-full py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2"
                    style={{
                      background: token ? 'var(--color-accent)' : 'var(--color-surface-3)',
                      color: token ? 'white' : 'var(--color-text-tertiary)',
                      opacity: loading ? 0.7 : 1,
                    }}
                  >
                    {loading ? <FiLoader size={14} className="animate-spin" /> : <FiGithub size={14} />}
                    {gh.connectButton}
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'push' && (
            <div className="space-y-4">
              {!user ? (
                <p className="text-xs text-center py-8" style={{ color: 'var(--color-text-secondary)' }}>
                  {gh.connectFirst}
                </p>
              ) : (
                <>
                  <div className="flex items-center gap-2 mb-3">
                    <button
                      onClick={() => setCreateMode(false)}
                      className="flex-1 py-2 rounded-lg text-xs font-medium"
                      style={{
                        background: !createMode ? 'var(--color-accent-subtle)' : 'var(--color-surface-3)',
                        color: !createMode ? 'var(--color-accent-hover)' : 'var(--color-text-secondary)',
                        border: !createMode ? '1px solid var(--color-accent)' : '1px solid var(--color-border-subtle)',
                      }}
                    >
                      {gh.existingRepo}
                    </button>
                    <button
                      onClick={() => setCreateMode(true)}
                      className="flex-1 py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1"
                      style={{
                        background: createMode ? 'var(--color-accent-subtle)' : 'var(--color-surface-3)',
                        color: createMode ? 'var(--color-accent-hover)' : 'var(--color-text-secondary)',
                        border: createMode ? '1px solid var(--color-accent)' : '1px solid var(--color-border-subtle)',
                      }}
                    >
                      <FiPlus size={12} />
                      {gh.newRepo}
                    </button>
                  </div>

                  {createMode ? (
                    <div className="space-y-3">
                      <input
                        value={newRepoName}
                        onChange={(e) => setNewRepoName(e.target.value)}
                        placeholder={gh.repoName}
                        className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                        style={{
                          background: 'var(--color-surface-3)',
                          color: 'var(--color-text-primary)',
                          border: '1px solid var(--color-border-default)',
                        }}
                        dir="ltr"
                      />
                      <input
                        value={newRepoDesc}
                        onChange={(e) => setNewRepoDesc(e.target.value)}
                        placeholder={gh.repoDescription}
                        className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                        style={{
                          background: 'var(--color-surface-3)',
                          color: 'var(--color-text-primary)',
                          border: '1px solid var(--color-border-default)',
                        }}
                      />
                      <label className="flex items-center gap-2 text-xs cursor-pointer" style={{ color: 'var(--color-text-secondary)' }}>
                        <input
                          type="checkbox"
                          checked={newRepoPrivate}
                          onChange={(e) => setNewRepoPrivate(e.target.checked)}
                        />
                        <FiLock size={12} />
                        {gh.privateRepo}
                      </label>
                    </div>
                  ) : (
                    <div
                      className="max-h-44 overflow-y-auto rounded-lg"
                      style={{ border: '1px solid var(--color-border-subtle)' }}
                    >
                      {repos.length === 0 ? (
                        <p className="text-xs text-center py-6" style={{ color: 'var(--color-text-tertiary)' }}>
                          {gh.noRepos}
                        </p>
                      ) : (
                        repos.map((repo) => (
                          <button
                            key={repo.id}
                            onClick={() => setSelectedRepo(repo.name)}
                            className="w-full flex items-center gap-2 px-3 py-2.5 text-right transition-colors"
                            style={{
                              background: selectedRepo === repo.name ? 'var(--color-accent-subtle)' : 'transparent',
                              color: selectedRepo === repo.name ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                              borderBottom: '1px solid var(--color-border-subtle)',
                            }}
                          >
                            {repo.private ? <FiLock size={12} /> : <FiGlobe size={12} />}
                            <span className="text-xs font-medium" dir="ltr">{repo.name}</span>
                          </button>
                        ))
                      )}
                    </div>
                  )}

                  <button
                    onClick={handlePush}
                    disabled={pushLoading || (!createMode && !selectedRepo)}
                    className="w-full py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2"
                    style={{
                      background: 'var(--color-accent)',
                      color: 'white',
                      opacity: pushLoading || (!createMode && !selectedRepo) ? 0.6 : 1,
                    }}
                  >
                    {pushLoading ? <FiLoader size={14} className="animate-spin" /> : <FiUpload size={14} />}
                    {createMode ? gh.createAndPush : gh.pushButton}
                  </button>
                </>
              )}
            </div>
          )}

          {activeTab === 'pull' && (
            <div className="space-y-4">
              {!user ? (
                <p className="text-xs text-center py-8" style={{ color: 'var(--color-text-secondary)' }}>
                  {gh.connectFirst}
                </p>
              ) : (
                <>
                  <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                    {gh.pullDescription}
                  </p>
                  <div
                    className="max-h-52 overflow-y-auto rounded-lg"
                    style={{ border: '1px solid var(--color-border-subtle)' }}
                  >
                    {repos.map((repo) => (
                      <button
                        key={repo.id}
                        onClick={() => setSelectedRepo(repo.name)}
                        className="w-full flex items-center gap-2 px-3 py-2.5 text-right transition-colors"
                        style={{
                          background: selectedRepo === repo.name ? 'var(--color-accent-subtle)' : 'transparent',
                          color: selectedRepo === repo.name ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                          borderBottom: '1px solid var(--color-border-subtle)',
                        }}
                      >
                        {repo.private ? <FiLock size={12} /> : <FiGlobe size={12} />}
                        <span className="text-xs font-medium" dir="ltr">{repo.name}</span>
                        {repo.description && (
                          <span className="text-[10px] mr-auto truncate max-w-[150px]" style={{ color: 'var(--color-text-tertiary)' }}>
                            {repo.description}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={handlePull}
                    disabled={pullLoading || !selectedRepo}
                    className="w-full py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2"
                    style={{
                      background: 'var(--color-accent)',
                      color: 'white',
                      opacity: pullLoading || !selectedRepo ? 0.6 : 1,
                    }}
                  >
                    {pullLoading ? <FiLoader size={14} className="animate-spin" /> : <FiDownload size={14} />}
                    {gh.pullButton}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
