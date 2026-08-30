import { getPresentations } from '@/lib/registry';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileCode, Eye, Edit, Trash2, Check, X, ExternalLink, Plus } from 'lucide-react';
import { format } from 'date-fns';

export default async function AdminDashboard() {
  const presentations = await getPresentations();

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Manage your presentations</p>
        </div>
        <Link href="/admin/presentations/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Presentation
          </Button>
        </Link>
      </div>

      {presentations.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileCode className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium">No presentations yet</h3>
            <p className="mt-2 text-muted-foreground">Add your first presentation to get started.</p>
            <Link href="/admin/presentations/new" className="mt-4 inline-block">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Presentation
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {presentations.map((presentation) => (
            <Card key={presentation.id}>
              <CardHeader className="flex flex-row items-center justify-between p-4">
                <div className="flex-1">
                  <CardTitle className="flex items-center gap-2">
                    {presentation.title}
                    <span className={presentation.visible ? 'text-green-600' : 'text-red-600'}>
                      {presentation.visible ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <X className="h-4 w-4" />
                      )}
                    </span>
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">{presentation.description}</p>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <Link href={`/presentations/${presentation.id}`} target="_blank">
                    <Button variant="ghost" size="sm" title="View">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href={presentation.githubUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="ghost" size="sm" title="Source">
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href={`/admin/presentations/${presentation.id}/edit`}>
                    <Button variant="ghost" size="sm" title="Edit">
                      <Edit className="h-4 w-4" />
                    </Button>
                  </Link>
                  <form action="/api/admin/presentations/delete" method="POST">
                    <input type="hidden" name="id" value={presentation.id} />
                    <Button type="submit" variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10" title="Delete">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </form>
                </div>
              </CardHeader>
              <CardContent className="px-4 pb-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">GitHub URL:</span>
                    <a href={presentation.githubUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline block truncate max-w-xs mt-1">
                      {presentation.githubUrl}
                    </a>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Entry Point:</span>
                    <span className="font-mono text-xs block mt-1">{presentation.entryPoint}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Created:</span>
                    <span className="block mt-1">{format(new Date(presentation.createdAt), 'MMM d, yyyy')}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Updated:</span>
                    <span className="block mt-1">{format(new Date(presentation.updatedAt), 'MMM d, yyyy')}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}