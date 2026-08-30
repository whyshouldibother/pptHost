'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Save, AlertCircle, GitBranch } from 'lucide-react';
import Link from 'next/link';

interface FormData {
  title: string;
  description: string;
  githubUrl: string;
  entryPoint: string;
  visible: boolean;
}

export default function NewPresentation() {
  const router = useRouter();
  const [formData, setFormData] = useState<FormData>({
    title: '',
    description: '',
    githubUrl: '',
    entryPoint: 'index.html',
    visible: true,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/admin/presentations/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        router.push('/admin');
        router.refresh();
      } else {
        setError(data.error || 'Failed to create presentation');
      }
    } catch {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">New Presentation</h1>
          <p className="text-muted-foreground">Add a new presentation from a GitHub repository</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Presentation Details</CardTitle>
          <CardDescription>
            Enter the GitHub repository URL and configuration for your presentation.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="flex items-center gap-2 text-sm text-destructive">
                <AlertCircle className="h-4 w-4" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="My Awesome Presentation"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="A brief description of the presentation"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="githubUrl">GitHub Repository URL *</Label>
              <div className="relative">
                <GitBranch className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="githubUrl"
                  value={formData.githubUrl}
                  onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                  placeholder="https://github.com/username/repo"
                  required
                  className="pl-10"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Supports URLs like: github.com/user/repo, github.com/user/repo/tree/branch, github.com/user/repo/tree/branch/path
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="entryPoint">Entry Point</Label>
              <Input
                id="entryPoint"
                value={formData.entryPoint}
                onChange={(e) => setFormData({ ...formData, entryPoint: e.target.value })}
                placeholder="index.html"
                required
              />
              <p className="text-xs text-muted-foreground">
                The HTML file to serve (relative to repo root or branch path). Default: index.html
              </p>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="visible"
                checked={formData.visible}
                onChange={(e) => setFormData({ ...formData, visible: e.target.checked })}
                className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
              />
              <Label htmlFor="visible" className="cursor-pointer">
                Visible on public site
              </Label>
            </div>
          </form>
        </CardContent>
        <CardFooter className="flex justify-end gap-2">
          <Link href="/admin">
            <Button type="button" variant="outline">Cancel</Button>
          </Link>
          <Button type="submit" form="presentation-form" disabled={loading}>
            <Save className="mr-2 h-4 w-4" />
            {loading ? 'Creating...' : 'Create Presentation'}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}