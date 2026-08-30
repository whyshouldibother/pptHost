import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/session';
import { createPresentation } from '@/lib/registry';
import { parseGitHubUrl } from '@/lib/github';

export async function POST(request: Request) {
  try {
    await requireAuth();
    const body = await request.json();
    
    const { title, description, githubUrl, entryPoint, visible } = body;

    if (!title || !githubUrl) {
      return NextResponse.json({ error: 'Title and GitHub URL are required' }, { status: 400 });
    }

    const githubInfo = parseGitHubUrl(githubUrl);
    if (!githubInfo) {
      return NextResponse.json({ error: 'Invalid GitHub URL' }, { status: 400 });
    }

    const presentation = await createPresentation({
      title,
      description: description || '',
      githubUrl,
      entryPoint: entryPoint || 'index.html',
      visible: visible ?? true,
    });

    return NextResponse.json(presentation);
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: 'An error occurred' }, { status: 500 });
  }
}