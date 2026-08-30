export interface GitHubRepoInfo {
  owner: string;
  repo: string;
  branch: string;
  path: string;
}

export function parseGitHubUrl(url: string): GitHubRepoInfo | null {
  const patterns = [
    /github\.com\/([^\/]+)\/([^\/]+)(?:\/tree\/([^\/]+))?(?:\/(.+))?/,
    /github\.com\/([^\/]+)\/([^\/]+)(?:\/blob\/([^\/]+))?(?:\/(.+))?/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      const [, owner, repo, branch = 'main', path = ''] = match;
      return { owner, repo, branch, path: path.replace(/\/$/, '') };
    }
  }
  return null;
}

export function buildPresentationRawUrl(
  githubUrl: string,
  entryPoint = 'index.html'
): string | null {
  const info = parseGitHubUrl(githubUrl);
  if (!info) return null;

  const path = entryPoint.startsWith('/') ? entryPoint.slice(1) : entryPoint;
  const fullPath = info.path ? `${info.path}/${path}` : path;

  return `https://raw.githubusercontent.com/${info.owner}/${info.repo}/${info.branch}/${fullPath}`;
}

export async function presentationExists(
  githubUrl: string,
  entryPoint = 'index.html'
): Promise<boolean> {
  const url = buildPresentationRawUrl(githubUrl, entryPoint);
  if (!url) return false;

  try {
    const response = await fetch(url, {
      method: 'HEAD',
      next: { revalidate: 3600 },
    });
    return response.ok;
  } catch {
    return false;
  }
}