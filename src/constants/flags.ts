export const FLAGS = {
    homeScriptureCarousel: 'home_scripture_carousel',
} as const

export type FlagKey = (typeof FLAGS)[keyof typeof FLAGS]
