import type { VideoProvider, VideoGenerationOptions, VideoGenerationResult } from '../types';

export class MockVideoProvider implements VideoProvider {
  async generate(options: VideoGenerationOptions): Promise<VideoGenerationResult> {
    // Simulate longer network delay for video generation
    await new Promise(resolve => setTimeout(resolve, 2000));

    const { width = 1280, height = 720, durationS, style = 'cartoon' } = options;

    // Create a simple video placeholder (in production, this would be an actual video file)
    // For now, we'll create an animated SVG that represents a video
    const svgContent = `
      <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#1a1a1a"/>
        <circle cx="50%" cy="50%" r="50" fill="#fff" opacity="0.2">
          <animate attributeName="r" values="50;60;50" dur="2s" repeatCount="indefinite"/>
        </circle>
        <text x="50%" y="40%" text-anchor="middle" font-family="Arial, sans-serif" font-size="32" fill="#fff">
          Mock Video
        </text>
        <text x="50%" y="50%" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" fill="#ccc">
          ${style.toUpperCase()}
        </text>
        <text x="50%" y="60%" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="#aaa">
          Duration: ${durationS}s
        </text>
        <text x="50%" y="70%" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="#888">
          ${options.prompt.substring(0, 80)}...
        </text>
      </svg>
    `.trim();

    const dataUrl = `data:image/svg+xml;base64,${Buffer.from(svgContent).toString('base64')}`;

    return {
      url: dataUrl,
      durationS: options.durationS,
      provider: 'mock',
      jobId: `mock-job-${Date.now()}`
    };
  }

  async checkStatus(jobId: string): Promise<{ status: string; url?: string }> {
    // Mock job status check
    return {
      status: 'completed',
      url: `https://mock-video-url.com/${jobId}.mp4`
    };
  }
}
