export type Testimonial = {
    id: string
    authorName: string
    authorRole: string | null
    schoolName: string | null
    quote: string
    rating: number
    photoUrl: string | null
    featured: boolean
    published: boolean
    displayOrder: number
    createdAt: string
    updatedAt: string
}

export type SaveTestimonialDto = {
    authorName: string
    authorRole: string
    schoolName: string
    quote: string
    rating: number
    photoUrl: string
    featured: boolean
    published: boolean
    displayOrder: number
}

// A YouTube video on the marketing site - MarketingVideoDTO. The links and thumbnail are built by the server from
// youtubeId.
export type MarketingVideo = {
    id: string
    title: string
    description: string | null
    youtubeId: string
    watchUrl: string
    embedUrl: string
    thumbnailUrl: string
    featured: boolean
    published: boolean
    displayOrder: number
    createdAt: string
    updatedAt: string
}

export type SaveMarketingVideoDto = {
    title: string
    description: string
    // Any YouTube link (watch, youtu.be, shorts, embed) or the bare video id.
    youtubeUrl: string
    featured: boolean
    published: boolean
    displayOrder: number
}

// The video id from a YouTube link, for the form's live preview - the server does the real check.
export function youtubeIdOf(value: string): string | null {
    const v = value.trim()
    if (/^[\w-]{11}$/.test(v)) return v
    const m = v.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/|v\/))([\w-]{11})/)
    return m ? m[1]! : null
}

export type BlogPost = {
    id: string
    title: string
    slug: string
    excerpt: string | null
    // Only on a single post (the list leaves it out).
    content: string | null
    coverImageUrl: string | null
    // The post's photos in order; the first is the cover.
    images: string[]
    authorName: string | null
    tags: string[]
    published: boolean
    publishedAt: string | null
    createdAt: string
    updatedAt: string
    // The post's category, or all null when it has none.
    categoryId: string | null
    categoryName: string | null
    categorySlug: string | null
    // The product features it is about, in catalog order; empty for none.
    features: BlogFeatureRef[]
}

export type BlogFeatureRef = {
    key: string
    label: string
}

// A product feature blog posts can be about - a fixed list from the server: the core features every school has,
// then every installable module (key = the module's key). Nothing to manage; the marketing site filters posts by
// them (/blog?feature=<key>) and shows related posts on each feature's page.
export type BlogFeature = {
    key: string
    label: string
    // 'Core', or the module's category ('Academics', 'Finance', ...).
    group: string
    description: string
    // An installable module (false = a core feature).
    module: boolean
    // Every post about it (drafts too), and the ones the marketing site shows.
    postCount: number
    publishedCount: number
}

// A post can be about at most this many features.
export const MAX_BLOG_FEATURES = 10

// Icons for the core features; modules use MODULE_ICON.
const CORE_FEATURE_ICON: StringMap = {
    'students': 'i-lucide-graduation-cap',
    'attendance': 'i-lucide-clipboard-check',
    'fees': 'i-lucide-banknote',
    'classes': 'i-lucide-school',
    'teachers-and-parents': 'i-lucide-user-round',
    'subjects': 'i-lucide-book-open',
    'academic-years': 'i-lucide-calendar-range',
    'users-and-roles': 'i-lucide-users',
    'dashboard': 'i-lucide-layout-dashboard',
    'school-settings': 'i-lucide-settings',
    'promotions': 'i-lucide-trending-up',
    'transactions': 'i-lucide-book-text',
    'parent-portal': 'i-lucide-house-heart',
    'calendar': 'i-lucide-calendar-heart',
    'exam-office': 'i-lucide-list-checks',
    'leader-board': 'i-lucide-trophy',
    'security': 'i-lucide-shield-check',
    'modules': 'i-lucide-blocks',
    'mobile-app': 'i-lucide-smartphone',
}

export function blogFeatureIcon(key: string): string {
    return MODULE_ICON[key] ?? CORE_FEATURE_ICON[key] ?? 'i-lucide-sparkles'
}

// A blog category: a post sits in at most one, and the marketing site lists and filters posts by them.
export type BlogCategory = {
    id: string
    name: string
    slug: string
    description: string | null
    displayOrder: number
    // Every post in it (drafts too), and the ones the marketing site shows.
    postCount: number
    publishedCount: number
}

export type SaveBlogCategoryDto = {
    name: string
    slug: string
    description: string
    displayOrder: number
}

export type SaveBlogPostDto = {
    title: string
    slug: string
    excerpt: string
    content: string
    images: string[]
    authorName: string
    tags: string[]
    published: boolean
    // Blank = no category.
    categoryId: string
    // Feature keys (BlogFeature.key).
    features: string[]
}

// A post can have at most this many photos.
export const MAX_BLOG_PHOTOS = 4

export type ContactStatus = 'NEW' | 'READ' | 'REPLIED' | 'ARCHIVED'

export type ContactMessage = {
    id: string
    name: string
    email: string
    // Null on messages sent before the form asked for it.
    school: string | null
    phone: string | null
    // The main challenge the sender describes.
    challenge: string
    status: ContactStatus
    createdAt: string
    updatedAt: string
    // The lead (status, owner) this message was made into.
    lead?: Lead | null
}

export type ContactStatusOption = {
    label: string
    value: ContactStatus
    color: 'primary' | 'neutral' | 'success' | 'warning'
}

export const CONTACT_STATUS_OPTIONS: ContactStatusOption[] = [
    { label: 'New', value: 'NEW', color: 'primary' },
    { label: 'Read', value: 'READ', color: 'neutral' },
    { label: 'Replied', value: 'REPLIED', color: 'success' },
    { label: 'Archived', value: 'ARCHIVED', color: 'warning' }
]

// A post's web address: lowercase letters and numbers, with single hyphens between them. The same rule
// the server enforces.
export const SLUG_MAX_LENGTH = 120

export function isValidSlug(slug: string): boolean {
    return slug.length <= SLUG_MAX_LENGTH && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
}

// What the server makes from a title when no slug is typed.
export function slugFromTitle(title: string): string {
    return title
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, SLUG_MAX_LENGTH)
        .replace(/-+$/, '')
}
