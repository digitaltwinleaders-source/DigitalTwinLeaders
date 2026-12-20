import { initializeApp } from 'firebase/app';
import { collection, getDocs, getFirestore, query, where } from 'firebase/firestore';
import { writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import {
  generateCouncilProfileCards,
  getCouncilProfileSlug
} from './generate-council-profile-cards.mts';

const __dirname = dirname(fileURLToPath(import.meta.url));

const firebaseConfig = {
    apiKey: 'AIzaSyBZm330nB9225eKJuJvC9jUEllwJDHN13c',
    authDomain: 'digitaltwinleaders-233df.firebaseapp.com',
    projectId: 'digitaltwinleaders-233df',
    storageBucket: 'digitaltwinleaders-233df.firebasestorage.app',
    messagingSenderId: '1001706627486',
    appId: '1:1001706627486:web:8c29d43752ce5bd446f68f'
};

const baseUrl = 'https://www.digitaltwinleaders.com';

async function generate() {
  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);

  const q = query(collection(db, 'blogs'), where('status', '==', 'published'));
  const snapshot = await getDocs(q);
  const toDate = (value: any): string | undefined => {
    const date = value?.toDate ? value.toDate() : value ? new Date(value) : undefined;
    return date && !Number.isNaN(date.getTime()) ? date.toISOString().slice(0, 10) : undefined;
  };
  const blogDocs = snapshot.docs
    .map(doc => ({
      slug: doc.data()['slug'],
      lastmod: toDate(doc.data()['updatedAt']) ?? toDate(doc.data()['createdAt'])
    }))
    .filter(b => b.slug);
  const slugs = blogDocs.map(b => b.slug);
  const blogLastmod = new Map<string, string | undefined>(blogDocs.map(b => [`/blog/${b.slug}`, b.lastmod]));
  const councilSnapshot = await getDocs(collection(db, 'council'));
  const councilMembers = councilSnapshot.docs.map(doc => ({
    id: doc.id,
    slug: doc.data()['slug'],
    name: doc.data()['name'],
    role: doc.data()['role'],
    organization: doc.data()['organization'],
    country: doc.data()['country'],
    countryName: doc.data()['countryName'],
    practitioner: doc.data()['practitioner'],
    dtph: doc.data()['dtph'],
    photoBase64: doc.data()['photoBase64'],
    imageUrl: doc.data()['imageUrl']
  }));
  const councilSlugs = councilMembers.map(getCouncilProfileSlug);
  await generateCouncilProfileCards(councilMembers);

  const staticRoutes = ['/', '/membership', '/blog', '/council', '/partners', '/project-planner', '/terms', '/refund-policy', '/privacy'];
  const blogRoutes = slugs.map((slug: string) => `/blog/${slug}`);
  const councilRoutes = councilSlugs.map(slug => `/council/${slug}`);
  const allRoutes = [...staticRoutes, ...blogRoutes, ...councilRoutes];
  // Only emit <lastmod> when the content has a real edit date. A build-date
  // stamp on every URL teaches search engines to ignore the field.

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allRoutes.map(route => `  <url>
    <loc>${baseUrl}${route.endsWith('/') ? route : route + '/'}</loc>
${blogLastmod.get(route) ? `    <lastmod>${blogLastmod.get(route)}</lastmod>\n` : ''}    <changefreq>${route === '/' ? 'weekly' : 'monthly'}</changefreq>
  </url>`).join('\n')}
</urlset>`;

  const outPath = resolve(__dirname, '../dist/digital-twin-leaders/browser/sitemap.xml');
  writeFileSync(outPath, sitemap);
  console.log(`Sitemap generated with ${allRoutes.length} URLs`);
}

generate().catch((error) => {
  console.error('Static build asset generation failed:', error);
  process.exit(1);
});
