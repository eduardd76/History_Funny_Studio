import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-6xl font-bold text-gray-900 mb-6">
            HistoFunny Studio
          </h1>
          <p className="text-2xl text-gray-600 mb-8">
            Transform your ideas into hilarious historical character videos
          </p>
          <p className="text-lg text-gray-500 max-w-2xl mx-auto mb-12">
            Describe your funny historical video idea, and our AI will create a complete
            script with characters, scenes, dialogue, and generate the final video.
          </p>
          <Link href="/studio/new">
            <Button size="lg" className="text-lg px-8 py-6">
              Start Creating →
            </Button>
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto mt-20">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-4xl mb-4">✍️</div>
            <h3 className="text-xl font-semibold mb-2">1. Describe Your Idea</h3>
            <p className="text-gray-600">
              Write what you want in plain English. Like "Napoleon and Caesar arguing about iPhones."
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-4xl mb-4">🎬</div>
            <h3 className="text-xl font-semibold mb-2">2. Edit & Customize</h3>
            <p className="text-gray-600">
              Review the AI-generated script, characters, and scenes. Edit anything you want.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-4xl mb-4">🎥</div>
            <h3 className="text-xl font-semibold mb-2">3. Generate Video</h3>
            <p className="text-gray-600">
              Click generate and get your funny historical video with voices and subtitles.
            </p>
          </div>
        </div>

        <div className="mt-20 text-center text-sm text-gray-500">
          <p className="mb-2">
            ✓ Public domain historical figures only
          </p>
          <p className="mb-2">
            ✓ Family-friendly comedy (light slapstick allowed)
          </p>
          <p>
            ✓ Full control over script, characters, and dialogue
          </p>
        </div>
      </div>
    </main>
  );
}
