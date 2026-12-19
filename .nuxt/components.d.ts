
import type { DefineComponent, SlotsType } from 'vue'
type IslandComponent<T extends DefineComponent> = T & DefineComponent<{}, {refresh: () => Promise<void>}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, SlotsType<{ fallback: { error: unknown } }>>
type HydrationStrategies = {
  hydrateOnVisible?: IntersectionObserverInit | true
  hydrateOnIdle?: number | true
  hydrateOnInteraction?: keyof HTMLElementEventMap | Array<keyof HTMLElementEventMap> | true
  hydrateOnMediaQuery?: string
  hydrateAfter?: number
  hydrateWhen?: boolean
  hydrateNever?: true
}
type LazyComponent<T> = (T & DefineComponent<HydrationStrategies, {}, {}, {}, {}, {}, {}, { hydrated: () => void }>)
interface _GlobalComponents {
      'AppFooter': typeof import("../app/components/layout/AppFooter.vue")['default']
    'AppHeader': typeof import("../app/components/layout/AppHeader.vue")['default']
    'FirstVisitBar': typeof import("../app/components/layout/FirstVisitBar.vue")['default']
    'MetroHeader': typeof import("../app/components/metro/MetroHeader.vue")['default']
    'MetroMap': typeof import("../app/components/metro/MetroMap.vue")['default']
    'SplitFlap': typeof import("../app/components/metro/SplitFlap.vue")['default']
    'ContactSection': typeof import("../app/components/sections/ContactSection.vue")['default']
    'EarlierWorkSection': typeof import("../app/components/sections/EarlierWorkSection.vue")['default']
    'ExperienceSection': typeof import("../app/components/sections/ExperienceSection.vue")['default']
    'HeroSection': typeof import("../app/components/sections/HeroSection.vue")['default']
    'NowSection': typeof import("../app/components/sections/NowSection.vue")['default']
    'ProductsSection': typeof import("../app/components/sections/ProductsSection.vue")['default']
    'StackSection': typeof import("../app/components/sections/StackSection.vue")['default']
    'WorkSection': typeof import("../app/components/sections/WorkSection.vue")['default']
    'CaseRows': typeof import("../app/components/ui/CaseRows.vue")['default']
    'CaseStudyCard': typeof import("../app/components/ui/CaseStudyCard.vue")['default']
    'CountUp': typeof import("../app/components/ui/CountUp.vue")['default']
    'ExternalLink': typeof import("../app/components/ui/ExternalLink.vue")['default']
    'HeroGraph': typeof import("../app/components/ui/HeroGraph.vue")['default']
    'NimiDiagram': typeof import("../app/components/ui/NimiDiagram.vue")['default']
    'SectionHead': typeof import("../app/components/ui/SectionHead.vue")['default']
    'NuxtWelcome': typeof import("../node_modules/nuxt/dist/app/components/welcome.vue")['default']
    'NuxtLayout': typeof import("../node_modules/nuxt/dist/app/components/nuxt-layout")['default']
    'NuxtErrorBoundary': typeof import("../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']
    'ClientOnly': typeof import("../node_modules/nuxt/dist/app/components/client-only")['default']
    'DevOnly': typeof import("../node_modules/nuxt/dist/app/components/dev-only")['default']
    'ServerPlaceholder': typeof import("../node_modules/nuxt/dist/app/components/server-placeholder")['default']
    'NuxtLink': typeof import("../node_modules/nuxt/dist/app/components/nuxt-link")['default']
    'NuxtLoadingIndicator': typeof import("../node_modules/nuxt/dist/app/components/nuxt-loading-indicator")['default']
    'NuxtTime': typeof import("../node_modules/nuxt/dist/app/components/nuxt-time.vue")['default']
    'NuxtRouteAnnouncer': typeof import("../node_modules/nuxt/dist/app/components/nuxt-route-announcer")['default']
    'NuxtImg': typeof import("../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtImg']
    'NuxtPicture': typeof import("../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtPicture']
    'NuxtPage': typeof import("../node_modules/nuxt/dist/pages/runtime/page")['default']
    'NoScript': typeof import("../node_modules/nuxt/dist/head/runtime/components")['NoScript']
    'Link': typeof import("../node_modules/nuxt/dist/head/runtime/components")['Link']
    'Base': typeof import("../node_modules/nuxt/dist/head/runtime/components")['Base']
    'Title': typeof import("../node_modules/nuxt/dist/head/runtime/components")['Title']
    'Meta': typeof import("../node_modules/nuxt/dist/head/runtime/components")['Meta']
    'Style': typeof import("../node_modules/nuxt/dist/head/runtime/components")['Style']
    'Head': typeof import("../node_modules/nuxt/dist/head/runtime/components")['Head']
    'Html': typeof import("../node_modules/nuxt/dist/head/runtime/components")['Html']
    'Body': typeof import("../node_modules/nuxt/dist/head/runtime/components")['Body']
    'NuxtIsland': typeof import("../node_modules/nuxt/dist/app/components/nuxt-island")['default']
    'NuxtRouteAnnouncer': typeof import("../node_modules/nuxt/dist/app/components/server-placeholder")['default']
      'LazyAppFooter': LazyComponent<typeof import("../app/components/layout/AppFooter.vue")['default']>
    'LazyAppHeader': LazyComponent<typeof import("../app/components/layout/AppHeader.vue")['default']>
    'LazyFirstVisitBar': LazyComponent<typeof import("../app/components/layout/FirstVisitBar.vue")['default']>
    'LazyMetroHeader': LazyComponent<typeof import("../app/components/metro/MetroHeader.vue")['default']>
    'LazyMetroMap': LazyComponent<typeof import("../app/components/metro/MetroMap.vue")['default']>
    'LazySplitFlap': LazyComponent<typeof import("../app/components/metro/SplitFlap.vue")['default']>
    'LazyContactSection': LazyComponent<typeof import("../app/components/sections/ContactSection.vue")['default']>
    'LazyEarlierWorkSection': LazyComponent<typeof import("../app/components/sections/EarlierWorkSection.vue")['default']>
    'LazyExperienceSection': LazyComponent<typeof import("../app/components/sections/ExperienceSection.vue")['default']>
    'LazyHeroSection': LazyComponent<typeof import("../app/components/sections/HeroSection.vue")['default']>
    'LazyNowSection': LazyComponent<typeof import("../app/components/sections/NowSection.vue")['default']>
    'LazyProductsSection': LazyComponent<typeof import("../app/components/sections/ProductsSection.vue")['default']>
    'LazyStackSection': LazyComponent<typeof import("../app/components/sections/StackSection.vue")['default']>
    'LazyWorkSection': LazyComponent<typeof import("../app/components/sections/WorkSection.vue")['default']>
    'LazyCaseRows': LazyComponent<typeof import("../app/components/ui/CaseRows.vue")['default']>
    'LazyCaseStudyCard': LazyComponent<typeof import("../app/components/ui/CaseStudyCard.vue")['default']>
    'LazyCountUp': LazyComponent<typeof import("../app/components/ui/CountUp.vue")['default']>
    'LazyExternalLink': LazyComponent<typeof import("../app/components/ui/ExternalLink.vue")['default']>
    'LazyHeroGraph': LazyComponent<typeof import("../app/components/ui/HeroGraph.vue")['default']>
    'LazyNimiDiagram': LazyComponent<typeof import("../app/components/ui/NimiDiagram.vue")['default']>
    'LazySectionHead': LazyComponent<typeof import("../app/components/ui/SectionHead.vue")['default']>
    'LazyNuxtWelcome': LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/welcome.vue")['default']>
    'LazyNuxtLayout': LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-layout")['default']>
    'LazyNuxtErrorBoundary': LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']>
    'LazyClientOnly': LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/client-only")['default']>
    'LazyDevOnly': LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/dev-only")['default']>
    'LazyServerPlaceholder': LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/server-placeholder")['default']>
    'LazyNuxtLink': LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-link")['default']>
    'LazyNuxtLoadingIndicator': LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-loading-indicator")['default']>
    'LazyNuxtTime': LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-time.vue")['default']>
    'LazyNuxtRouteAnnouncer': LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-route-announcer")['default']>
    'LazyNuxtImg': LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtImg']>
    'LazyNuxtPicture': LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtPicture']>
    'LazyNuxtPage': LazyComponent<typeof import("../node_modules/nuxt/dist/pages/runtime/page")['default']>
    'LazyNoScript': LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['NoScript']>
    'LazyLink': LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Link']>
    'LazyBase': LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Base']>
    'LazyTitle': LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Title']>
    'LazyMeta': LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Meta']>
    'LazyStyle': LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Style']>
    'LazyHead': LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Head']>
    'LazyHtml': LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Html']>
    'LazyBody': LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Body']>
    'LazyNuxtIsland': LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-island")['default']>
    'LazyNuxtRouteAnnouncer': LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/server-placeholder")['default']>
}

declare module 'vue' {
  export interface GlobalComponents extends _GlobalComponents { }
}

export const AppFooter: typeof import("../app/components/layout/AppFooter.vue")['default']
export const AppHeader: typeof import("../app/components/layout/AppHeader.vue")['default']
export const FirstVisitBar: typeof import("../app/components/layout/FirstVisitBar.vue")['default']
export const MetroHeader: typeof import("../app/components/metro/MetroHeader.vue")['default']
export const MetroMap: typeof import("../app/components/metro/MetroMap.vue")['default']
export const SplitFlap: typeof import("../app/components/metro/SplitFlap.vue")['default']
export const ContactSection: typeof import("../app/components/sections/ContactSection.vue")['default']
export const EarlierWorkSection: typeof import("../app/components/sections/EarlierWorkSection.vue")['default']
export const ExperienceSection: typeof import("../app/components/sections/ExperienceSection.vue")['default']
export const HeroSection: typeof import("../app/components/sections/HeroSection.vue")['default']
export const NowSection: typeof import("../app/components/sections/NowSection.vue")['default']
export const ProductsSection: typeof import("../app/components/sections/ProductsSection.vue")['default']
export const StackSection: typeof import("../app/components/sections/StackSection.vue")['default']
export const WorkSection: typeof import("../app/components/sections/WorkSection.vue")['default']
export const CaseRows: typeof import("../app/components/ui/CaseRows.vue")['default']
export const CaseStudyCard: typeof import("../app/components/ui/CaseStudyCard.vue")['default']
export const CountUp: typeof import("../app/components/ui/CountUp.vue")['default']
export const ExternalLink: typeof import("../app/components/ui/ExternalLink.vue")['default']
export const HeroGraph: typeof import("../app/components/ui/HeroGraph.vue")['default']
export const NimiDiagram: typeof import("../app/components/ui/NimiDiagram.vue")['default']
export const SectionHead: typeof import("../app/components/ui/SectionHead.vue")['default']
export const NuxtWelcome: typeof import("../node_modules/nuxt/dist/app/components/welcome.vue")['default']
export const NuxtLayout: typeof import("../node_modules/nuxt/dist/app/components/nuxt-layout")['default']
export const NuxtErrorBoundary: typeof import("../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']
export const ClientOnly: typeof import("../node_modules/nuxt/dist/app/components/client-only")['default']
export const DevOnly: typeof import("../node_modules/nuxt/dist/app/components/dev-only")['default']
export const ServerPlaceholder: typeof import("../node_modules/nuxt/dist/app/components/server-placeholder")['default']
export const NuxtLink: typeof import("../node_modules/nuxt/dist/app/components/nuxt-link")['default']
export const NuxtLoadingIndicator: typeof import("../node_modules/nuxt/dist/app/components/nuxt-loading-indicator")['default']
export const NuxtTime: typeof import("../node_modules/nuxt/dist/app/components/nuxt-time.vue")['default']
export const NuxtRouteAnnouncer: typeof import("../node_modules/nuxt/dist/app/components/nuxt-route-announcer")['default']
export const NuxtImg: typeof import("../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtImg']
export const NuxtPicture: typeof import("../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtPicture']
export const NuxtPage: typeof import("../node_modules/nuxt/dist/pages/runtime/page")['default']
export const NoScript: typeof import("../node_modules/nuxt/dist/head/runtime/components")['NoScript']
export const Link: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Link']
export const Base: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Base']
export const Title: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Title']
export const Meta: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Meta']
export const Style: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Style']
export const Head: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Head']
export const Html: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Html']
export const Body: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Body']
export const NuxtIsland: typeof import("../node_modules/nuxt/dist/app/components/nuxt-island")['default']
export const NuxtRouteAnnouncer: typeof import("../node_modules/nuxt/dist/app/components/server-placeholder")['default']
export const LazyAppFooter: LazyComponent<typeof import("../app/components/layout/AppFooter.vue")['default']>
export const LazyAppHeader: LazyComponent<typeof import("../app/components/layout/AppHeader.vue")['default']>
export const LazyFirstVisitBar: LazyComponent<typeof import("../app/components/layout/FirstVisitBar.vue")['default']>
export const LazyMetroHeader: LazyComponent<typeof import("../app/components/metro/MetroHeader.vue")['default']>
export const LazyMetroMap: LazyComponent<typeof import("../app/components/metro/MetroMap.vue")['default']>
export const LazySplitFlap: LazyComponent<typeof import("../app/components/metro/SplitFlap.vue")['default']>
export const LazyContactSection: LazyComponent<typeof import("../app/components/sections/ContactSection.vue")['default']>
export const LazyEarlierWorkSection: LazyComponent<typeof import("../app/components/sections/EarlierWorkSection.vue")['default']>
export const LazyExperienceSection: LazyComponent<typeof import("../app/components/sections/ExperienceSection.vue")['default']>
export const LazyHeroSection: LazyComponent<typeof import("../app/components/sections/HeroSection.vue")['default']>
export const LazyNowSection: LazyComponent<typeof import("../app/components/sections/NowSection.vue")['default']>
export const LazyProductsSection: LazyComponent<typeof import("../app/components/sections/ProductsSection.vue")['default']>
export const LazyStackSection: LazyComponent<typeof import("../app/components/sections/StackSection.vue")['default']>
export const LazyWorkSection: LazyComponent<typeof import("../app/components/sections/WorkSection.vue")['default']>
export const LazyCaseRows: LazyComponent<typeof import("../app/components/ui/CaseRows.vue")['default']>
export const LazyCaseStudyCard: LazyComponent<typeof import("../app/components/ui/CaseStudyCard.vue")['default']>
export const LazyCountUp: LazyComponent<typeof import("../app/components/ui/CountUp.vue")['default']>
export const LazyExternalLink: LazyComponent<typeof import("../app/components/ui/ExternalLink.vue")['default']>
export const LazyHeroGraph: LazyComponent<typeof import("../app/components/ui/HeroGraph.vue")['default']>
export const LazyNimiDiagram: LazyComponent<typeof import("../app/components/ui/NimiDiagram.vue")['default']>
export const LazySectionHead: LazyComponent<typeof import("../app/components/ui/SectionHead.vue")['default']>
export const LazyNuxtWelcome: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/welcome.vue")['default']>
export const LazyNuxtLayout: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-layout")['default']>
export const LazyNuxtErrorBoundary: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']>
export const LazyClientOnly: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/client-only")['default']>
export const LazyDevOnly: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/dev-only")['default']>
export const LazyServerPlaceholder: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/server-placeholder")['default']>
export const LazyNuxtLink: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-link")['default']>
export const LazyNuxtLoadingIndicator: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-loading-indicator")['default']>
export const LazyNuxtTime: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-time.vue")['default']>
export const LazyNuxtRouteAnnouncer: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-route-announcer")['default']>
export const LazyNuxtImg: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtImg']>
export const LazyNuxtPicture: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtPicture']>
export const LazyNuxtPage: LazyComponent<typeof import("../node_modules/nuxt/dist/pages/runtime/page")['default']>
export const LazyNoScript: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['NoScript']>
export const LazyLink: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Link']>
export const LazyBase: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Base']>
export const LazyTitle: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Title']>
export const LazyMeta: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Meta']>
export const LazyStyle: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Style']>
export const LazyHead: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Head']>
export const LazyHtml: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Html']>
export const LazyBody: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Body']>
export const LazyNuxtIsland: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-island")['default']>
export const LazyNuxtRouteAnnouncer: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/server-placeholder")['default']>

export const componentNames: string[]
