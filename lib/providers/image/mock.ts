import type { ImageProvider, ImageGenerationOptions, ImageGenerationResult } from '../types';

export class MockImageProvider implements ImageProvider {
  async generate(options: ImageGenerationOptions): Promise<ImageGenerationResult> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Generate a placeholder image URL using a service like placeholder.com or generate SVG data URL
    const { width = 1024, height = 768, style = 'cartoon' } = options;

    // Create a data URL for a simple SVG placeholder
    const svgContent = `
      <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#e0e0e0"/>
        <text x="50%" y="40%" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" fill="#666">
          Mock Image: ${style}
        </text>
        <text x="50%" y="50%" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="#888">
          ${options.prompt.substring(0, 100)}
        </text>
        <text x="50%" y="60%" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="#aaa">
          ${width}x${height}
        </text>
      </svg>
    `.trim();

    const dataUrl = `data:image/svg+xml;base64,${Buffer.from(svgContent).toString('base64')}`;

    return {
      url: dataUrl,
      revisedPrompt: options.prompt,
      provider: 'mock'
    };
  }
}
