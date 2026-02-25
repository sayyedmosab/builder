const GITHUB_API = 'https://api.github.com';
const TOKEN_KEY = 'reactforge_github_token';

export function getGitHubToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setGitHubToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function removeGitHubToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

async function githubFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const token = getGitHubToken();
  if (!token) throw new Error('GitHub token not set');

  const res = await fetch(`${GITHUB_API}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github.v3+json',
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `GitHub API error: ${res.status}`);
  }

  return res;
}

export interface GitHubUser {
  login: string;
  avatar_url: string;
  name: string | null;
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  private: boolean;
  html_url: string;
  description: string | null;
  default_branch: string;
  updated_at: string;
}

export interface GitHubTreeEntry {
  path: string;
  type: 'blob' | 'tree';
  sha: string;
  size?: number;
}

export async function getUser(): Promise<GitHubUser> {
  const res = await githubFetch('/user');
  return res.json();
}

export async function listRepos(page = 1, perPage = 30): Promise<GitHubRepo[]> {
  const res = await githubFetch(`/user/repos?sort=updated&per_page=${perPage}&page=${page}&affiliation=owner`);
  return res.json();
}

export async function createRepo(name: string, description: string, isPrivate: boolean): Promise<GitHubRepo> {
  const res = await githubFetch('/user/repos', {
    method: 'POST',
    body: JSON.stringify({ name, description, private: isPrivate, auto_init: false }),
  });
  return res.json();
}

export async function pushFiles(
  owner: string,
  repo: string,
  files: Record<string, string>,
  message: string,
  branch = 'main'
): Promise<void> {
  let parentSha: string | undefined;
  let treeSha: string | undefined;

  try {
    const refRes = await githubFetch(`/repos/${owner}/${repo}/git/ref/heads/${branch}`);
    const refData = await refRes.json();
    parentSha = refData.object.sha;

    const commitRes = await githubFetch(`/repos/${owner}/${repo}/git/commits/${parentSha}`);
    const commitData = await commitRes.json();
    treeSha = commitData.tree.sha;
  } catch {
    // empty repo
  }

  const blobs = await Promise.all(
    Object.entries(files).map(async ([path, content]) => {
      const blobRes = await githubFetch(`/repos/${owner}/${repo}/git/blobs`, {
        method: 'POST',
        body: JSON.stringify({ content: btoa(unescape(encodeURIComponent(content))), encoding: 'base64' }),
      });
      const blobData = await blobRes.json();
      return { path, mode: '100644' as const, type: 'blob' as const, sha: blobData.sha };
    })
  );

  const treeBody: Record<string, unknown> = { tree: blobs };
  if (treeSha) treeBody.base_tree = treeSha;

  const treeRes = await githubFetch(`/repos/${owner}/${repo}/git/trees`, {
    method: 'POST',
    body: JSON.stringify(treeBody),
  });
  const treeData = await treeRes.json();

  const commitBody: Record<string, unknown> = {
    message,
    tree: treeData.sha,
  };
  if (parentSha) commitBody.parents = [parentSha];

  const newCommitRes = await githubFetch(`/repos/${owner}/${repo}/git/commits`, {
    method: 'POST',
    body: JSON.stringify(commitBody),
  });
  const newCommitData = await newCommitRes.json();

  if (parentSha) {
    await githubFetch(`/repos/${owner}/${repo}/git/refs/heads/${branch}`, {
      method: 'PATCH',
      body: JSON.stringify({ sha: newCommitData.sha }),
    });
  } else {
    await githubFetch(`/repos/${owner}/${repo}/git/refs`, {
      method: 'POST',
      body: JSON.stringify({ ref: `refs/heads/${branch}`, sha: newCommitData.sha }),
    });
  }
}

export async function getRepoTree(owner: string, repo: string, branch = 'main'): Promise<GitHubTreeEntry[]> {
  const res = await githubFetch(`/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`);
  const data = await res.json();
  return data.tree || [];
}

export async function getFileContent(owner: string, repo: string, path: string, branch = 'main'): Promise<string> {
  const res = await githubFetch(`/repos/${owner}/${repo}/contents/${path}?ref=${branch}`);
  const data = await res.json();
  if (data.encoding === 'base64') {
    return decodeURIComponent(escape(atob(data.content.replace(/\n/g, ''))));
  }
  return data.content || '';
}

export async function pullRepoFiles(
  owner: string,
  repo: string,
  branch = 'main'
): Promise<Record<string, string>> {
  const tree = await getRepoTree(owner, repo, branch);
  const fileEntries = tree.filter(
    (e) => e.type === 'blob' && !e.path.startsWith('.') && !e.path.includes('node_modules')
  );

  const results: Record<string, string> = {};

  const textExtensions = [
    '.ts', '.tsx', '.js', '.jsx', '.json', '.css', '.html', '.md',
    '.txt', '.yaml', '.yml', '.toml', '.env', '.gitignore', '.svg',
  ];

  const textFiles = fileEntries.filter((e) =>
    textExtensions.some((ext) => e.path.endsWith(ext)) || !e.path.includes('.')
  );

  const batches: GitHubTreeEntry[][] = [];
  for (let i = 0; i < textFiles.length; i += 5) {
    batches.push(textFiles.slice(i, i + 5));
  }

  for (const batch of batches) {
    const contents = await Promise.all(
      batch.map(async (entry) => {
        try {
          const content = await getFileContent(owner, repo, entry.path, branch);
          return { path: entry.path, content };
        } catch {
          return null;
        }
      })
    );
    for (const item of contents) {
      if (item) results[item.path] = item.content;
    }
  }

  return results;
}
