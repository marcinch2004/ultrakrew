import fs from 'node:fs';
import path from 'node:path';

const MEDIA_ROOT = path.resolve('media');

const TYPES: Record<string, string> = {
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
};

function sendLocalMedia(
  req: { url?: string },
  res: {
    statusCode: number;
    setHeader: (name: string, value: string) => void;
    end: (body?: string) => void;
  },
  next: () => void,
) {
  const requestUrl = new URL(req.url ?? '/', 'http://local');
  const relative = decodeURIComponent(requestUrl.pathname).replace(/^\/+/, '');
  const file = path.resolve(MEDIA_ROOT, relative);
  const rootWithSep = MEDIA_ROOT.endsWith(path.sep) ? MEDIA_ROOT : MEDIA_ROOT + path.sep;
  if (file !== MEDIA_ROOT && !file.startsWith(rootWithSep)) {
    res.statusCode = 403;
    res.end('Forbidden');
    return;
  }

  fs.stat(file, (error, stat) => {
    if (error || !stat.isFile()) {
      next();
      return;
    }
    res.setHeader('Content-Type', TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream');
    fs.createReadStream(file).pipe(res as unknown as NodeJS.WritableStream);
  });
}

type MediaServer = {
  middlewares: {
    use: (path: string, handler: typeof sendLocalMedia) => void;
  };
};

/** Serves ./media at /media during dev and preview. The folder is not part of the build. */
export function localMediaPlugin() {
  const attach = (server: MediaServer) => {
    server.middlewares.use('/media', sendLocalMedia);
  };
  return {
    name: 'ultrakrew-local-media',
    configureServer: attach,
    configurePreviewServer: attach,
  };
}
