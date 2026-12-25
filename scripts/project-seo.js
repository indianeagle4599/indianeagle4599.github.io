(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    root.ProjectSeo = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    const ORIGIN = 'https://hiteshgoyal.me';

    const DESCRIPTORS = {
        audiobench: 'ASR evaluation workbench',
        'ask-krishna': 'Bhagavad Gita reflection app',
        'media-search-engine': 'Semantic image search',
        pixtyle: 'Computer vision image stylizer',
        flodoro: 'Pomodoro timer and task manager',
        cognify: 'Android puzzle app',
        'os-toolkit': 'Python filesystem toolkit',
        'lazy-resume': 'LLM resume parser',
        'ai-generated-image-classifier': 'PyTorch'
    };

    const SCHEMA = {
        audiobench: { type: 'SoftwareApplication', applicationCategory: 'DeveloperApplication' },
        'ask-krishna': { type: 'SoftwareApplication', applicationCategory: 'ReferenceApplication' },
        'media-search-engine': { type: 'SoftwareApplication', applicationCategory: 'MultimediaApplication' },
        pixtyle: { type: 'SoftwareApplication', applicationCategory: 'MultimediaApplication' },
        cognify: { type: 'SoftwareApplication', applicationCategory: 'GameApplication' },
        flodoro: {
            type: 'SoftwareApplication',
            applicationCategory: 'ProductivityApplication',
            alternateName: ['Flodoro Pomodoro', 'Flodoro Timer', 'Flomodoro', 'Flowmodoro', 'Floro', 'Florodo']
        },
        'os-toolkit': { type: 'SoftwareApplication', applicationCategory: 'DeveloperApplication' },
        'lazy-resume': { type: 'SoftwareApplication', applicationCategory: 'BusinessApplication' },
        'fuzzy-hybrid-stock-trading': { type: 'CreativeWork' },
        'ai-generated-image-classifier': { type: 'CreativeWork' }
    };

    function pageUrl(slug) {
        return `${ORIGIN}/projects/${slug}/`;
    }

    function absolute(src) {
        const path = String(src || '').trim().replace(/^\.\//, '').replace(/^\//, '');
        return path ? `${ORIGIN}/${path}` : '';
    }

    function leaves(project) {
        const blocks = project.media && Array.isArray(project.media.blocks) ? project.media.blocks : [];
        return blocks.flatMap(block => {
            if (!block || typeof block !== 'object') return [];
            if (block.presentation === 'gallery' || block.presentation === 'grid') {
                return Array.isArray(block.items) ? block.items : [];
            }
            if (block.presentation === 'comparison') {
                return (Array.isArray(block.groups) ? block.groups : []).flatMap(group => [
                    group && group.source,
                    ...(group && Array.isArray(group.variants) ? group.variants : [])
                ].filter(Boolean));
            }
            return [];
        });
    }

    function pickImage(project) {
        if (project.slug === 'audiobench') {
            return {
                src: 'assets/projects/audiobench/30-results-leaderboard-share.png',
                alt: 'AudioBench leaderboard comparing ASR models across benchmark conditions',
                large: true,
                width: 1200,
                height: 630
            };
        }
        const items = leaves(project);
        const image = items.find(item => item
            && item.type === 'image'
            && typeof item.src === 'string' && item.src.trim()
            && typeof item.alt === 'string' && item.alt.trim());
        if (image) return { src: image.src.trim(), alt: image.alt.trim(), large: true };
        const video = items.find(item => item
            && item.type === 'video'
            && typeof item.poster === 'string' && item.poster.trim());
        if (video) {
            const alt = typeof video.title === 'string' && video.title.trim()
                ? video.title.trim()
                : `${project.title} preview`;
            return { src: video.poster.trim(), alt, large: true };
        }
        if (typeof project.logo === 'string' && /\.(png|jpe?g|webp|gif)$/i.test(project.logo)) {
            return { src: project.logo, alt: `${project.title} logo`, large: false };
        }
        return { src: 'assets/hg-logo-4k.png', alt: 'Hitesh Goyal', large: false };
    }

    function keywords(project) {
        const tags = Array.isArray(project.displayTags) && project.displayTags.length
            ? project.displayTags
            : (Array.isArray(project.tags) ? project.tags : []);
        return tags.filter(tag => typeof tag === 'string' && tag.trim()).map(tag => tag.trim());
    }

    function httpsLinks(project) {
        return (Array.isArray(project.links) ? project.links : [])
            .map(link => link && typeof link.url === 'string' ? link.url.trim() : '')
            .filter(url => /^https:\/\//i.test(url));
    }

    function githubRepository(project) {
        return httpsLinks(project).find(url => /^https:\/\/github\.com\/[^/]+\/[^/]+/i.test(url));
    }

    function primaryProgrammingLanguage(project) {
        const tags = Array.isArray(project.tags) ? project.tags : [];
        if (tags.includes('Python')) return 'Python';
        if (tags.includes('JavaScript')) return 'JavaScript';
        if (tags.includes('TypeScript')) return 'TypeScript';
        return '';
    }

    function forProject(project) {
        const slug = String(project.slug || '').trim();
        const name = slug === 'ai-generated-image-classifier'
            ? 'Detecting AI-Generated Images'
            : String(project.title || slug).trim();
        const descriptor = DESCRIPTORS[slug] || '';
        const title = descriptor
            ? `${name} | ${descriptor} | Hitesh Goyal`
            : `${name} | Hitesh Goyal`;
        const description = String(project.seoDescription || project.summary || '').trim()
            || `${name}, a project by Hitesh Goyal, Applied AI Engineer.`;
        const url = pageUrl(slug);
        const image = pickImage(project);
        const imageUrl = absolute(image.src);
        const schema = SCHEMA[slug] || { type: 'CreativeWork' };
        const linkUrls = httpsLinks(project);
        const sameAs = linkUrls.filter(link => link !== url
            && !(slug === 'audiobench' && /amplifydental\.ai\//i.test(link)));
        const work = {
            '@type': schema.type,
            '@id': `${url}#work`,
            name,
            description,
            url,
            image: imageUrl,
            inLanguage: 'en',
            author: {
                '@type': 'Person',
                '@id': `${ORIGIN}/#hitesh-goyal`,
                name: 'Hitesh Goyal',
                url: `${ORIGIN}/`
            },
            keywords: keywords(project).join(', ')
        };
        if (schema.applicationCategory) work.applicationCategory = schema.applicationCategory;
        if (Array.isArray(schema.alternateName) && schema.alternateName.length) work.alternateName = schema.alternateName;
        if (typeof project.license === 'string' && project.license.trim()) work.license = project.license.trim();
        if (sameAs.length) work.sameAs = sameAs;
        const codeRepository = githubRepository(project);
        if (codeRepository) {
            work.codeRepository = codeRepository;
            const language = primaryProgrammingLanguage(project);
            if (language) work.programmingLanguage = language;
            work['@type'] = schema.type === 'SoftwareSourceCode'
                ? 'SoftwareSourceCode'
                : [schema.type, 'SoftwareSourceCode'];
        }
        if (slug === 'audiobench') {
            work.sourceOrganization = {
                '@type': 'Organization',
                name: 'Amplify Dental',
                url: 'https://amplifydental.ai/'
            };
        }

        const jsonLd = {
            '@context': 'https://schema.org',
            '@graph': [
                {
                    '@type': 'WebPage',
                    '@id': `${url}#webpage`,
                    url,
                    name: title,
                    description,
                    inLanguage: 'en',
                    isPartOf: { '@id': `${ORIGIN}/#website` },
                    about: { '@id': `${ORIGIN}/#hitesh-goyal` },
                    mainEntity: { '@id': `${url}#work` },
                    breadcrumb: { '@id': `${url}#breadcrumbs` },
                    primaryImageOfPage: imageUrl
                },
                work,
                {
                    '@type': 'BreadcrumbList',
                    '@id': `${url}#breadcrumbs`,
                    itemListElement: [
                        {
                            '@type': 'ListItem',
                            position: 1,
                            name: 'Hitesh Goyal',
                            item: `${ORIGIN}/`
                        },
                        {
                            '@type': 'ListItem',
                            position: 2,
                            name,
                            item: url
                        }
                    ]
                }
            ]
        };

        return {
            slug,
            title,
            description,
            url,
            image: imageUrl,
            imageAlt: image.alt,
            imageWidth: image.width,
            imageHeight: image.height,
            twitterCard: image.large ? 'summary_large_image' : 'summary',
            jsonLd
        };
    }

    return { ORIGIN, pageUrl, forProject };
});
