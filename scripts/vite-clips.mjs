import { createReadStream, existsSync, statSync } from 'node:fs';
import { join, normalize, sep } from 'node:path';

/* ═══════════════════════════════════════════════════════════════════
   Dev only: serve the recorded clips at /clips, from the gitignored
   clips/ folder the recorder writes to - the same URLs that
   production answers through api/clip.js out of R2.

   With byte ranges, because Safari will not play a video from a
   server that cannot serve them. A clip that is not on disk falls
   through to a 404, and the card shows its live component instead.
   ═══════════════════════════════════════════════════════════════════ */

const TYPES = { '.mp4': 'video/mp4', '.jpg': 'image/jpeg' };

export function clips() {
  return {
    name: 'rewamp-dev-clips',
    apply: 'serve',
    configureServer(server) {
      const dir = join(server.config.root, 'clips');

      server.middlewares.use('/clips', (req, res, next) => {
        const path = normalize(join(dir, decodeURIComponent((req.url ?? '').split('?')[0])));
        const type = TYPES[path.slice(path.lastIndexOf('.'))];
        // The landing page's clips are ordinary files in public/.
        if ((req.url ?? '').startsWith('/bento/')) return next();
        if (!path.startsWith(dir + sep) || !type || !existsSync(path)) {
          res.statusCode = 404;
          res.end('Not found');
          return;
        }

        const size = statSync(path).size;
        res.setHeader('Content-Type', type);
        res.setHeader('Accept-Ranges', 'bytes');
        res.setHeader('Cache-Control', 'no-cache');

        const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '');
        if (range) {
          const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
          const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
          if (start > end || start >= size) {
            res.statusCode = 416;
            res.setHeader('Content-Range', `bytes */${size}`);
            res.end();
            return;
          }
          res.statusCode = 206;
          res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`);
          res.setHeader('Content-Length', end - start + 1);
          createReadStream(path, { start, end }).pipe(res);
          return;
        }

        res.setHeader('Content-Length', size);
        createReadStream(path).pipe(res);
      });
    },
  };
}
