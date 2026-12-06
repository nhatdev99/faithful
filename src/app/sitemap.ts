import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://faithful.roncodes.site';

  const routes = [
    '',
    '/install',
    '/app',
    '/bible',
    '/community',
    '/notes',
    '/donate',
    '/hymns',
    '/profile',
    '/login',
    '/register',
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: route === '' ? 1 : route === '/install' ? 0.9 : 0.8,
  }));
}
