'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Project {
  id: string;
  title: string;
  prompt: string;
  status: string;
  stylePreset: string;
  characters: Array<{
    id: string;
    name: string;
    historicalFigureId: string | null;
    description: string | null;
    voiceHint: string | null;
  }>;
  scenes: Array<{
    id: string;
    order: number;
    setting: string;
    beatSummary: string | null;
    visualPrompt: string;
    durationS: number;
    status: string;
    dialogueLines: Array<{
      id: string;
      text: string;
      emotion: string;
      timingS: number;
      character: {
        name: string;
      };
    }>;
    assets: Array<{
      id: string;
      kind: string;
      url: string;
    }>;
  }>;
  finalVideos?: Array<{
    id: string;
    url: string;
    durationS: number;
    subtitlesUrl: string | null;
  }>;
}

export default function StudioProjectPage() {
  const params = useParams();
  const projectId = params.id as string;

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const fetchProject = async () => {
    try {
      const response = await fetch(`/api/projects/${projectId}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch project');
      }

      setProject(data.project);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load project');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProject();
  }, [projectId]);

  const handleGenerateVideo = async () => {
    setGenerating(true);
    setError('');

    try {
      const response = await fetch(`/api/projects/${projectId}/generate`, {
        method: 'POST',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to start video generation');
      }

      // Poll for updates
      const interval = setInterval(async () => {
        await fetchProject();
      }, 3000);

      setTimeout(() => {
        clearInterval(interval);
        setGenerating(false);
      }, 30000); // Stop polling after 30 seconds
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate video');
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading project...</p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Project not found</h2>
          <p className="text-gray-600">The project you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  const finalVideo = project.finalVideos?.[0];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">{project.title}</h1>
              <p className="text-sm text-gray-500">
                Status: <span className="font-medium">{project.status}</span> •
                Style: {project.stylePreset}
              </p>
            </div>
            <div className="flex gap-3">
              {!finalVideo && project.status !== 'generating' && (
                <Button
                  onClick={handleGenerateVideo}
                  disabled={generating}
                  size="lg"
                >
                  {generating ? 'Generating...' : 'Generate Video'}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {/* Final Video */}
        {finalVideo && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Final Video</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-100 rounded-lg p-8 text-center">
                <div className="text-6xl mb-4">🎬</div>
                <p className="text-lg font-medium mb-2">Video Ready!</p>
                <p className="text-sm text-gray-600 mb-4">
                  Duration: {Math.floor(finalVideo.durationS)}s
                </p>
                <div className="flex gap-3 justify-center">
                  <Button asChild>
                    <a href={finalVideo.url} target="_blank" rel="noopener noreferrer">
                      View Video
                    </a>
                  </Button>
                  {finalVideo.subtitlesUrl && (
                    <Button variant="outline" asChild>
                      <a href={finalVideo.subtitlesUrl} download>
                        Download Subtitles
                      </a>
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Characters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Characters ({project.characters.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              {project.characters.map((character) => (
                <div key={character.id} className="border rounded-lg p-4">
                  <h3 className="font-semibold text-lg">{character.name}</h3>
                  <p className="text-sm text-gray-600 mb-2">{character.description}</p>
                  {character.voiceHint && (
                    <p className="text-xs text-gray-500">Voice: {character.voiceHint}</p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Scenes Timeline */}
        <Card>
          <CardHeader>
            <CardTitle>Scenes ({project.scenes.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {project.scenes.map((scene, index) => (
                <div key={scene.id} className="border rounded-lg p-4">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold mb-2">{scene.setting}</h3>
                      <p className="text-sm text-gray-600 mb-3">{scene.beatSummary}</p>

                      {/* Storyboard Image */}
                      {scene.assets.find(a => a.kind === 'image') && (
                        <div className="mb-3">
                          <img
                            src={scene.assets.find(a => a.kind === 'image')?.url}
                            alt={scene.setting}
                            className="w-full max-w-md rounded border"
                          />
                        </div>
                      )}

                      {/* Dialogue */}
                      <div className="space-y-2">
                        {scene.dialogueLines.map((line) => (
                          <div key={line.id} className="bg-gray-50 rounded p-3">
                            <div className="text-xs text-gray-500 mb-1">
                              {line.character.name} • {line.emotion}
                            </div>
                            <div className="text-sm">{line.text}</div>
                          </div>
                        ))}
                      </div>

                      <div className="mt-3 flex items-center gap-4 text-xs text-gray-500">
                        <span>Duration: {scene.durationS}s</span>
                        <span>Status: {scene.status}</span>
                        <span>Assets: {scene.assets.length}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
