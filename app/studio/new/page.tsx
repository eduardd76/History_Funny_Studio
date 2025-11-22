'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const STYLE_PRESETS = [
  { value: 'cartoon', label: 'Cartoon', description: 'Animated comic style' },
  { value: 'cinematic', label: 'Cinematic', description: 'Realistic movie look' },
  { value: 'claymation', label: 'Claymation', description: 'Stop-motion clay style' },
  { value: 'pixel', label: 'Pixel Art', description: '8-bit retro gaming' },
  { value: 'blackwhite', label: 'Black & White', description: 'Classic silent film' },
];

export default function NewProjectPage() {
  const router = useRouter();
  const [prompt, setPrompt] = useState('');
  const [stylePreset, setStylePreset] = useState('cartoon');
  const [lengthTarget, setLengthTarget] = useState(60);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!prompt.trim() || prompt.length < 10) {
      setError('Please provide a more detailed description (at least 10 characters)');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          stylePreset,
          lengthTarget,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate plan');
      }

      if (data.moderationFlags?.flagged) {
        setError(data.moderationFlags.reason || 'Content was flagged by moderation');
        setLoading(false);
        return;
      }

      // Navigate to the project studio
      router.push(`/studio/project/${data.project.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container max-w-4xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Create New Video</h1>
          <p className="text-gray-600">
            Describe your funny historical video idea and we'll generate a complete plan
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Video Idea</CardTitle>
            <CardDescription>
              Describe what happens in your video. Include historical characters and the situation.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label htmlFor="prompt">Your Idea</Label>
              <Textarea
                id="prompt"
                placeholder="Example: Napoleon and Julius Caesar arguing about who would win at playing video games, with Einstein as the referee. They're in a modern gaming café, getting increasingly competitive."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={6}
                className="mt-2"
              />
              <p className="text-sm text-gray-500 mt-2">
                {prompt.length} characters (minimum 10)
              </p>
            </div>

            <div>
              <Label>Style</Label>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-2">
                {STYLE_PRESETS.map((style) => (
                  <button
                    key={style.value}
                    onClick={() => setStylePreset(style.value)}
                    className={`p-3 rounded-lg border-2 text-center transition-all ${
                      stylePreset === style.value
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="font-semibold text-sm">{style.label}</div>
                    <div className="text-xs text-gray-500 mt-1">{style.description}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="length">Target Length: {lengthTarget}s</Label>
              <input
                id="length"
                type="range"
                min="15"
                max="180"
                step="15"
                value={lengthTarget}
                onChange={(e) => setLengthTarget(parseInt(e.target.value))}
                className="w-full mt-2"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>15s</span>
                <span>90s</span>
                <span>180s</span>
              </div>
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <Button
                onClick={handleGenerate}
                disabled={loading}
                size="lg"
                className="flex-1"
              >
                {loading ? 'Generating Plan...' : 'Generate Plan'}
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push('/')}
                disabled={loading}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h3 className="font-semibold text-blue-900 mb-2">Content Policy</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>✓ Only public domain historical figures (no living persons without rights)</li>
            <li>✓ Family-friendly comedy (light slapstick allowed)</li>
            <li>✓ No hateful, violent, or adult content</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
