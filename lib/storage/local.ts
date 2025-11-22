import fs from 'fs/promises';
import path from 'path';
import { randomBytes } from 'crypto';

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads');
const GENERATED_DIR = path.join(process.cwd(), 'public', 'generated');

export async function ensureUploadDirs() {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.mkdir(GENERATED_DIR, { recursive: true });
}

export async function saveFile(
  buffer: Buffer,
  filename: string,
  type: 'upload' | 'generated' = 'generated'
): Promise<string> {
  await ensureUploadDirs();

  const dir = type === 'upload' ? UPLOAD_DIR : GENERATED_DIR;
  const ext = path.extname(filename);
  const base = path.basename(filename, ext);
  const randomId = randomBytes(8).toString('hex');
  const safeFilename = `${base}-${randomId}${ext}`;
  const filepath = path.join(dir, safeFilename);

  await fs.writeFile(filepath, buffer);

  // Return public URL path
  return `/${type === 'upload' ? 'uploads' : 'generated'}/${safeFilename}`;
}

export async function saveDataURL(
  dataUrl: string,
  filename: string,
  type: 'upload' | 'generated' = 'generated'
): Promise<string> {
  // Extract base64 data from data URL
  const matches = dataUrl.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
  if (!matches || matches.length !== 3) {
    throw new Error('Invalid data URL');
  }

  const buffer = Buffer.from(matches[2], 'base64');
  return saveFile(buffer, filename, type);
}

export async function deleteFile(publicPath: string): Promise<void> {
  try {
    const filepath = path.join(process.cwd(), 'public', publicPath);
    await fs.unlink(filepath);
  } catch (error) {
    console.error('Error deleting file:', error);
  }
}
