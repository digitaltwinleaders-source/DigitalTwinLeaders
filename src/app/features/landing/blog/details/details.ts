import { Subscribe } from '../../../../shared/components/subscribe/subscribe';
import { Component, computed, DestroyRef, inject, signal, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { BlogService } from '../../../../core/services/blog.service';
import { Blog } from '../../../../core/models/blog.model';
import { SeoService } from '../../../../core/services/seo.service';
import { CouncilMember } from '../../../../core/models/council-member.model';
import { CouncilService } from '../../../../core/services/council.service';
import { ImageService } from '../../../../core/services/image.service';
import { JoinCta } from '../../../../shared/components/join-cta/join-cta';

@Component({
  selector: 'app-blog-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, Subscribe, JoinCta],
  templateUrl: './details.html',
  styleUrls: ['./details.scss']
})
export class BlogDetailComponent implements OnInit {
  blogService = inject(BlogService);
  private route = inject(ActivatedRoute);
  private sanitizer = inject(DomSanitizer);
  private seo = inject(SeoService);
  private platformId = inject(PLATFORM_ID);
  private councilService = inject(CouncilService);
  private imageService = inject(ImageService);
  private destroyRef = inject(DestroyRef);

  blog = signal<Blog | null>(null);
  loading = signal(true);
  prevPost = signal<Blog | null>(null);
  nextPost = signal<Blog | null>(null);
  private councilMembers = signal<CouncilMember[]>([]);
  authors = computed(() => {
    const blog = this.blog();
    if (!blog) return [];

    const members = this.councilMembers();
    const profileMembers = members.filter(member =>
      blog.authorIds === undefined || Boolean(member.id && blog.authorIds.includes(member.id))
    );
    const names = (blog.author || '').split(',').map(name => name.trim()).filter(Boolean);
    const guestAuthor = blog.guestAuthor?.trim();

    if (!names.length) {
      names.push(...profileMembers.map(member => member.name).filter(Boolean));
    }
    if (guestAuthor && !names.some(name => name.toLowerCase() === guestAuthor.toLowerCase())) {
      names.push(guestAuthor);
    }
    const guestAuthorIndex = guestAuthor
      ? names.map(name => name.toLowerCase()).lastIndexOf(guestAuthor.toLowerCase())
      : -1;

    return names.map((name, index) => {
      const member = index === guestAuthorIndex
        ? undefined
        : profileMembers.find(candidate =>
            candidate.name.trim().toLowerCase() === name.toLowerCase()
          );
      return {
        name,
        profileSlug: member?.slug || member?.id || '',
        photoUrl: member ? this.imageService.getDisplayUrl(member) : ''
      };
    });
  });
  singleAuthorPhoto = computed(() => {
    const authors = this.authors();
    return authors.length === 1 ? authors[0].photoUrl : '';
  });

  safeContent = () => {
    const content = this.blog()?.content || '';
    const wrappingContent = content.replace(/(?:\u00a0|&nbsp;|&#0*160;|&#x0*a0;)/gi, ' ');
    return this.sanitizer.bypassSecurityTrustHtml(wrappingContent);
  };

  ngOnInit() {
    this.councilService.getMembers().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: members => this.councilMembers.set(members),
      error: error => console.error('Failed to load council profiles for blog authors:', error)
    });

    this.route.paramMap.subscribe(params => {
      const blog = this.route.snapshot.data['blog'] as Blog | null;
      if (blog) {
        this.setBlog(blog);
        return;
      }

      const slug = params.get('slug');
      if (slug && isPlatformBrowser(this.platformId)) {
        this.loading.set(true);
        this.blog.set(null);
        this.blogService.getBlogBySlug(slug)
          .then(result => {
            if (this.route.snapshot.paramMap.get('slug') === slug) {
              this.setBlog(result);
            }
          })
          .catch(err => {
            if (this.route.snapshot.paramMap.get('slug') === slug) {
              console.error('🔴 getBlogBySlug failed:', err);
              this.setBlog(null);
            }
          });
        return;
      }

      this.setBlog(null);
    });
  }

  private setBlog(blog: Blog | null) {
    this.blog.set(blog);
    this.prevPost.set(null);
    this.nextPost.set(null);
    this.loading.set(false);

    if (!blog) return;
    const createdAtDate = blog.createdAt
      ? typeof blog.createdAt.toDate === 'function'
        ? blog.createdAt.toDate()
        : new Date(blog.createdAt)
      : null;

    this.seo.update({
      title: blog.title,
      description: blog.excerpt || blog.title,
      image: blog.coverImageUrl,
      url: `/blog/${blog.slug}/`,
      type: 'article',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: blog.title,
        description: blog.excerpt || blog.title,
        author: blog.author
          ? blog.author.split(',').map(name => name.trim()).filter(Boolean).map(name => ({
              '@type': 'Person',
              name,
            }))
          : { '@type': 'Organization', name: 'Digital Twin Leaders' },
        image: blog.coverImageUrl || undefined,
        datePublished: createdAtDate && !Number.isNaN(createdAtDate.getTime())
          ? createdAtDate.toISOString()
          : undefined,
        publisher: {
          '@type': 'Organization',
          name: 'Digital Twin Leaders',
          logo: { '@type': 'ImageObject', url: 'https://www.digitaltwinleaders.com/assets/logo.png' },
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': `https://www.digitaltwinleaders.com/blog/${blog.slug}/`,
        },
      },
    });

    if (blog.createdAt && isPlatformBrowser(this.platformId)) {
      this.blogService.getAdjacentBlogs(blog.createdAt)
        .then(adjacent => {
          this.prevPost.set(adjacent.prev);
          this.nextPost.set(adjacent.next);
        })
        .catch(err => {
          console.warn('🟡 getAdjacentBlogs failed (non-fatal):', err);
        });
    }
  }

  formatDate(ts: any): string {
    if (!ts) return '';
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  hasDisplayAuthor(): boolean {
    return this.authors().length > 0;
  }
}