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
  const slugs = snapshot.docs.map(doc => doc.data()['slug']).filter(Boolean);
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

  const staticRoutes = ['/', '/membership', '/blog', '/council', '/knowledge-hub', '/project-planner', '/terms', '/refund-policy', '/privacy'];
  const blogRoutes = slugs.map((slug: string) => `/blog/${slug}`);
  const councilRoutes = councilSlugs.map(slug => `/council/${slug}`);
  const allRoutes = [...staticRoutes, ...blogRoutes, ...councilRoutes];
  const lastmod = new Date().toISOString().slice(0, 10);

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allRoutes.map(route => `  <url>
    <loc>${baseUrl}${route.endsWith('/') ? route : route + '/'}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${route === '/' ? 'weekly' : 'monthly'}</changefreq>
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
