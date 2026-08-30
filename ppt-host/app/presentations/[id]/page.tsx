import { notFound } from 'next/navigation';
import { getPresentationById } from '@/lib/registry';
import { buildPresentationRawUrl, presentationExists } from '@/lib/github';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ExternalLink, ShieldAlert } from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function PresentationPage({ params }: Props) {
  const { id } = await params;
  const presentation = await getPresentationById(id);

  if (!presentation || !presentation.visible) {
    notFound();
  }

  const rawUrl = buildPresentationRawUrl(presentation.githubUrl, presentation.entryPoint);
  const exists = rawUrl ? await presentationExists(presentation.githubUrl, presentation.entryPoint) : false;

  return (
    <div className="flex flex-col flex-1 min-h-screen">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-xl font-bold">pptHost</Link>
            <span className="text-muted-foreground">/</span>
            <span className="font-medium truncate max-w-xs">{presentation.title}</span>
          </div>
          <div className="flex items-center gap-2">
            <Link href={presentation.githubUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="ghost" size="sm">
                <ExternalLink className="mr-2 h-4 w-4" />
                Source
              </Button>
            </Link>
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 flex">
        {exists && rawUrl ? (
          <iframe
            src={rawUrl}
            className="flex-1 w-full border-0"
            title={presentation.title}
            sandbox="allow-scripts allow-downloads allow-forms allow-popups"
            allow="autoplay; fullscreen; presentation"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="flex-1 w-full flex items-center justify-center p-4">
            <div className="text-center">
              <ShieldAlert className="mx-auto h-12 w-12 text-muted-foreground" />
              <h2 className="mt-4 text-xl font-semibold">Unable to load presentation</h2>
              <p className="mt-2 text-muted-foreground max-w-md">
                Could not fetch the presentation from GitHub. The entry point file may not exist, 
                the repository might be private, or there might be a network issue.
              </p>
              <div className="mt-6 flex gap-2 justify-center">
                <Link href={presentation.githubUrl} target="_blank" rel="noopener noreferrer">
                  <Button>
                    <ExternalLink className="mr-2 h-4 w-4" />
                    View on GitHub
                  </Button>
                </Link>
                <Link href="/">
                  <Button variant="outline">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Browse presentations
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}