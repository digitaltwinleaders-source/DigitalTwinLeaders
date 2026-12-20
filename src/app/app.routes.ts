import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ResolveFn, Routes } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { adminGuard } from './core/guards/admin.guard';
import type { Blog } from './core/models/blog.model';
import type { CouncilMember } from './core/models/council-member.model';
import { BlogService } from './core/services/blog.service';
import { CouncilService } from './core/services/council.service';

const blogResolver: ResolveFn<Blog | null> = route => {
    const slug = route.paramMap.get('slug');
    if (!slug || isPlatformBrowser(inject(PLATFORM_ID))) return null;
    return inject(BlogService).getBlogBySlug(slug);
};

export interface CouncilProfileData {
    member: CouncilMember;
    contributions: Blog[];
}

const councilProfileResolver: ResolveFn<CouncilProfileData | null> = async route => {
    const slug = route.paramMap.get('slug');
    if (!slug) return null;

    const councilService = inject(CouncilService);
    const blogService = inject(BlogService);
    const member = await councilService.getMemberBySlug(slug);
    if (!member) return null;

    const contributions = member.id
        ? await firstValueFrom(blogService.getPublishedByAuthorId(member.id, member.name))
        : [];
    return { member, contributions };
};

export const routes: Routes = [
    // ── Admin routes ──────────────────────
    {
        path: 'admin/login',
        loadComponent: () =>
            import('./features/admin/login/login')
                .then(m => m.AdminLoginComponent)
    },
    {
        path: 'admin',
        canActivate: [adminGuard],
        loadComponent: () =>
            import('./features/admin/layout/layout')
                .then(m => m.AdminLayoutComponent),
        children: [
            {
                path: 'council',
                loadComponent: () =>
                    import('./features/admin/council/council')
                        .then(m => m.AdminCouncilComponent)
            },
            {
                path: 'partners',
                loadComponent: () =>
                    import('./features/admin/partners/partners')
                        .then(m => m.AdminPartnersComponent)
            },
            { path: 'blog', loadComponent: () => import('./features/admin/blog-list/blog-list').then(m => m.AdminBlogListComponent) },
            { path: 'blog/new', loadComponent: () => import('./features/admin/blog-editor/blog-editor').then(m => m.AdminBlogEditorComponent) },
            { path: 'blog/edit/:id', loadComponent: () => import('./features/admin/blog-editor/blog-editor').then(m => m.AdminBlogEditorComponent) },
            {
                path: '',
                redirectTo: 'council',
                pathMatch: 'full'
            }
        ]
    },
    // ── Public Routes ─────────────────────
    {
        path: '',
        loadComponent: () =>
            import('./layout/layout').then(m => m.Layout),
        children: [
            {
                path: '',
                loadComponent: () => import('./features/landing/landing').then(m => m.Landing)
            },
            { path: 'knowledge-hub', redirectTo: 'project-planner', pathMatch: 'full' },
            {
                path: 'project-planner',
                loadComponent: () =>
                    import('./features/landing/institute-planner/institute-planner')
                        .then(m => m.InstitutePlanner)
            },
            {
                path: 'blog',
                loadComponent: () =>
                    import('./features/landing/blog/list/list').then(m => m.BlogListComponent)
            },
            {
                path: 'blog/:slug',
                resolve: { blog: blogResolver },
                loadComponent: () =>
                    import('./features/landing/blog/details/details').then(m => m.BlogDetailComponent)
            },
            {
                path: 'membership',
                loadComponent: () =>
                    import('./features/landing/membership/membership').then(m => m.Membership)
            },
            {
                path: 'council/:slug',
                resolve: { profile: councilProfileResolver },
                loadComponent: () =>
                    import('./features/landing/council/profile/council-profile')
                        .then(m => m.CouncilProfileComponent)
            },
            {
                path: 'council',
                loadComponent: () =>
                    import('./features/landing/council/council').then(m => m.CouncilComponent)
            },
            {
                path: 'partners',
                loadComponent: () =>
                    import('./features/landing/partners/partners').then(m => m.PartnersComponent)
            },
            {
                path: 'terms',
                loadComponent: () =>
                    import('./features/legal/terms/terms').then(m => m.Terms)
            },
            {
                path: 'refund-policy',
                loadComponent: () =>
                    import('./features/legal/refund-policy/refund-policy').then(m => m.RefundPolicy)
            },
            {
                path: 'privacy',
                loadComponent: () =>
                    import('./features/legal/privacy/privacy').then(m => m.Privacy)
            }
        ]
    },
    {
        path: '**',
        redirectTo: '',
        pathMatch: 'full'
    }
];
