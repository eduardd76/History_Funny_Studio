import type { LipSyncProvider, LipSyncOptions, LipSyncResult } from '../types';

export class MockLipSyncProvider implements LipSyncProvider {
  async sync(options: LipSyncOptions): Promise<LipSyncResult> {
    // Simulate network delay for lip sync processing
    await new Promise(resolve => setTimeout(resolve, 1500));

    const durationS = options.durationS || 5;

    // Create a mock video placeholder
    const svgContent = `
      <svg width="512" height="512" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#2a2a2a"/>
        <circle cx="256" cy="200" r="80" fill="#ffdbac" stroke="#333" stroke-width="3"/>
        <circle cx="230" cy="180" r="10" fill="#333"/>
        <circle cx="282" cy="180" r="10" fill="#333"/>
        <ellipse cx="256" cy="240" rx="30" ry="15" fill="#ff6b6b">
          <animate attributeName="ry" values="15;8;15" dur="0.5s" repeatCount="indefinite"/>
        </ellipse>
        <text x="50%" y="90%" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="#ccc">
          Mock Lip Sync Video
        </text>
      </svg>
    `.trim();

    const dataUrl = `data:image/svg+xml;base64,${Buffer.from(svgContent).toString('base64')}`;

    return {
      url: dataUrl,
      durationS,
      provider: 'mock'
    };
  }
}
