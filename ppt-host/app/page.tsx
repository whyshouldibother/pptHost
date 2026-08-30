import Link from 'next/link';
import { getVisiblePresentations } from '@/lib/registry';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Monitor, ExternalLink, FileCode } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const presentations = await getVisiblePresentations();

  return (
    <div className="flex flex-col flex-1">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <h1 className="text-xl font-bold">pptHost</h1>
          <nav className="flex items-center gap-4">
            <Link href="/admin" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Admin
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 container mx-auto py-12 px-4">
        <section className="mb-12 text-center">
          <h2 className="text-4xl font-bold tracking-tight sm:text-6xl">Presentations</h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Browse and access HTML presentations hosted from public GitHub repositories.
          </p>
        </section>

        <section>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {presentations.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <FileCode className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-medium">No presentations yet</h3>
                <p className="mt-2 text-muted-foreground">
                  Add presentations from the admin panel to get started.
                </p>
              </div>
            ) : (
              presentations.map((presentation) => (
                <Card key={presentation.id} className="flex flex-col h-full">
                  <CardHeader>
                    <CardTitle className="line-clamp-1">{presentation.title}</CardTitle>
                    <CardDescription className="line-clamp-2">{presentation.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col justify-between">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                      <ExternalLink className="h-4 w-4" />
                      <span className="truncate">{new URL(presentation.githubUrl).hostname}</span>
                    </div>
                    <div className="flex gap-2">
                      <Link href={`/presentations/${presentation.id}`}>
                        <Button className="flex-1" size="sm">
                          <Monitor className="mr-2 h-4 w-4" />
                          View
                        </Button>
                      </Link>
                      <Link href={presentation.githubUrl} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" className="flex-1" size="sm">
                          <ExternalLink className="mr-2 h-4 w-4" />
                          Source
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </section>
      </main>

      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          pptHost - A central host for HTML presentations
        </div>
      </footer>
    </div>
  );
}