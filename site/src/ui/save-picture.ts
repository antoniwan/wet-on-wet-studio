import type {Keeper} from '../saves/keeper.ts';
import type {Studio} from '../studio/studio.ts';

export interface Picture {
  url: string;
  filename: string;
  width: number;
  height: number;
}

/** On claude.ai a page may not download by itself, so the host is asked. */
interface DownloadHost {
  save(file: {filename: string; data: Blob}): Promise<void>;
}
declare global {
  interface Window {
    claude?: {use?: (name: string) => Promise<DownloadHost | null>};
  }
}
let host: DownloadHost | null = null;
window.claude?.use?.('downloads').then(
  h => {
    host = h;
  },
  () => {},
);

/** The painting as a PNG. */
export function pictureOf({painting, keeper, course}: Studio<Keeper>): Picture {
  const url = painting.picture('image/png'),
    {columns: width, rows: height} = painting.surface,
    filename =
      (keeper.name || course.name)
        .replace(/[^\p{L}\p{N} _-]/gu, '')
        .trim()
        .replace(/\s+/g, '-')
        .toLowerCase() + '.png';
  return {url, filename, width, height};
}

/** The same for the visitor to download, or null if the host has taken care of it. */
export async function savePicture(studio: Studio<Keeper>): Promise<Picture | null> {
  const picture = pictureOf(studio),
    {url, filename} = picture;
  if (host) {
    const bytes = Uint8Array.from(atob(url.split(',')[1]), c => c.charCodeAt(0));
    try {
      await host.save({filename, data: new Blob([bytes], {type: 'image/png'})});
      return null;
    } catch (e) {
      const {code, message} = (e ?? {}) as {code?: string; message?: string};
      if (/declin|cancel|denied/i.test((code || '') + (message || ''))) return null;
    }
  }
  return picture;
}
