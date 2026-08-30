import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/session';
import { updatePresentation } from '@/lib/registry';
import { parseGitHubUrl } from '@/lib/github';

export async function POST(request: Request) {
  try {
    await requireAuth();
    const body = await request.json();
    
    const { id, title, description, githubUrl, entryPoint, visible } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    if (githubUrl) {
      const githubInfo = parseGitHubUrl(githubUrl);
      if (!githubInfo) {
        return NextResponse.json({ error: 'Invalid GitHub URL' }, { status: 400 });
      }
    }

    const presentation = await updatePresentation(id, {
      title,
      description,
      githubUrl,
      entryPoint,
      visible,
    });

    if (!presentation) {
      return NextResponse.json({ error: 'Presentation not found' }, { status: 404 });
    }

    return NextResponse.json(presentation);
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: 'An error occurred' }, { status: 500 });
  }
}