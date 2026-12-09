type ConnectServer = {
  middlewares: {
    use: (handler: (req: { url?: string }, res: unknown, next: () => void) => void) => void;
  };
};

/** Astro's dev server does not serve public/admin/index.html for /admin/. */
export function adminIndexPlugin() {
  const attach = (server: ConnectServer) => {
    server.middlewares.use((req, _res, next) => {
      const pathname = new URL(req.url ?? '/', 'http://local').pathname;
      if (pathname === '/admin' || pathname === '/admin/') {
        req.url = '/admin/index.html';
      }
      next();
    });
  };
  return {
    name: 'ultrakrew-admin-index',
    configureServer: attach,
    configurePreviewServer: attach,
  };
}
