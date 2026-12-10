// The system admin's side of the marketing site's content (testimonials, videos, blog, contact messages).
export const MarketingApi = () => {
  const { $api } = useNuxtApp()

  const page = async (url: string) => {
    try {
      const res = await $api(url) as any
      if (!res)
        throw new Error('Failed to fetch')
      return { ...res, data: res.data, meta: useMeta(res.meta) }
    } catch (err: any) {
      useHandleError(err)
    }
  }

  const send = async (url: string, method: 'POST' | 'PUT' | 'PATCH' | 'DELETE', body?: unknown) => {
    try {
      const res = await $api(url, { method, body }) as any
      return res?.data
    } catch (err: any) {
      useHandleError(err)
    }
  }

  return {
    listTestimonials: (p: number, size: number) => page(`/marketing/testimonials?page=${p}&size=${size}`),
    createTestimonial: (dto: SaveTestimonialDto) => send('/marketing/testimonials', 'POST', dto),
    updateTestimonial: (id: string, dto: SaveTestimonialDto) => send(`/marketing/testimonials/${id}`, 'PUT', dto),
    deleteTestimonial: (id: string) => send(`/marketing/testimonials/${id}`, 'DELETE'),

    listVideos: (p: number, size: number) => page(`/marketing/videos?page=${p}&size=${size}`),
    createVideo: (dto: SaveMarketingVideoDto) => send('/marketing/videos', 'POST', dto),
    updateVideo: (id: string, dto: SaveMarketingVideoDto) => send(`/marketing/videos/${id}`, 'PUT', dto),
    deleteVideo: (id: string) => send(`/marketing/videos/${id}`, 'DELETE'),

    // category: a category id, 'none' for posts without one, or left out for all. feature: a feature key.
    listPosts: (p: number, size: number, category?: string, feature?: string) =>
      page(`/marketing/blog?page=${p}&size=${size}${category ? `&category=${encodeURIComponent(category)}` : ''}${feature ? `&feature=${encodeURIComponent(feature)}` : ''}`),
    // The fixed list of features a post can be about, with post counts.
    listFeatures: () => $api('/marketing/blog/features')
      .then((res: any) => (res?.data || []) as BlogFeature[]).catch(useHandleError),
    // The feature keys a post seems to be about, from its words. Nothing is saved.
    suggestFeatures: (dto: SaveBlogPostDto) => $api('/marketing/blog/features/suggest', { method: 'POST', body: dto })
      .then((res: any) => (res?.data || []) as string[]).catch(useHandleError),
    listCategories: () => $api('/marketing/blog/categories')
      .then((res: any) => (res?.data || []) as BlogCategory[]).catch(useHandleError),
    createCategory: (dto: SaveBlogCategoryDto) => send('/marketing/blog/categories', 'POST', dto),
    updateCategory: (id: string, dto: SaveBlogCategoryDto) => send(`/marketing/blog/categories/${id}`, 'PUT', dto),
    // Its posts stay, uncategorised.
    deleteCategory: (id: string) => send(`/marketing/blog/categories/${id}`, 'DELETE'),
    getPost: (id: string) => $api(`/marketing/blog/${id}`).then((res: any) => res.data as BlogPost).catch(useHandleError),
    // Whether the slug is well formed and no other post uses it (a post may keep its own).
    slugAvailable: async (slug: string, excludeId?: string) => {
      try {
        const query = new URLSearchParams({ slug })
        if (excludeId) query.set('excludeId', excludeId)
        const res = await $api(`/marketing/blog/slug-available?${query}`) as any
        return res.data === true
      } catch {
        // If the check itself fails the server still validates on save.
        return true
      }
    },
    createPost: (dto: SaveBlogPostDto) => send('/marketing/blog', 'POST', dto),
    // One photo per call; the URL it comes back with is added to the post's photos.
    // The testimonial author's photo - returns its URL for photoUrl.
    uploadTestimonialPhoto: async (file: File) => {
      try {
        const body = new FormData()
        body.append('photo', file)
        const res = await $api('/marketing/testimonials/photo', { method: 'POST', body }) as any
        return res.data.url as string
      } catch (err: any) {
        useHandleError(err)
      }
    },
    uploadPostImage: async (file: File) => {
      try {
        const body = new FormData()
        body.append('image', file)
        const res = await $api('/marketing/blog/images', { method: 'POST', body }) as any
        return res.data.url as string
      } catch (err: any) {
        useHandleError(err)
      }
    },
    updatePost: (id: string, dto: SaveBlogPostDto) => send(`/marketing/blog/${id}`, 'PUT', dto),
    deletePost: (id: string) => send(`/marketing/blog/${id}`, 'DELETE'),

    listMessages: (p: number, size: number, status?: string) =>
      page(`/marketing/contact?page=${p}&size=${size}${status ? `&status=${status}` : ''}`),
    unreadMessages: () => $api('/marketing/contact/unread').then((res: any) => Number(res.data || 0)).catch(() => 0),
    updateMessageStatus: (id: string, status: ContactStatus) => send(`/marketing/contact/${id}/status`, 'PATCH', { status }),
    deleteMessage: (id: string) => send(`/marketing/contact/${id}`, 'DELETE')
  }
}
