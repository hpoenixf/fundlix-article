import UiLayout from './UiLayout.vue'
import UiLocaleSelect from './UiLocaleSelect.vue'
import HomeCatalogAction from './HomeCatalogAction.vue'
import RecommendedReading from './RecommendedReading.vue'
import GettingStartedTopic from './GettingStartedTopic.vue'
import ArchitectureGallery from './ArchitectureGallery.vue'
import ArticleReadingBrief from './ArticleReadingBrief.vue'
import ReadingDirectory from './ReadingDirectory.vue'
import DirectoryMenu from './DirectoryMenu.vue'
import RecentArticles from './RecentArticles.vue'
import SiteAnalytics from './SiteAnalytics.vue'
import OpenEtfTopic from './OpenEtfTopic.vue'
import OpenEtfTopicEntry from './OpenEtfTopicEntry.vue'
import DefaultTheme from 'vitepress/theme'
import { h } from 'vue'
import { withBase, type Theme } from 'vitepress'
import ChapterCatalog from './ChapterCatalog.vue'
import FlagshipEntry from './FlagshipEntry.vue'
import ContinueReading from './ContinueReading.vue'
import HomeReaderTabs from './HomeReaderTabs.vue'
import HomeCuratedReading from './HomeCuratedReading.vue'
import HomeSeriesEntries from './HomeSeriesEntries.vue'
import HomeOverview from './HomeOverview.vue'
import PanoramaSeries from './PanoramaSeries.vue'
import EngineeringAtlas from './EngineeringAtlas.vue'
import MeetingPracticeNav from './MeetingPracticeNav.vue'
import FinanceTopic from './FinanceTopic.vue'
import ArticleContext from './ArticleContext.vue'
import ArticleProvenance from './ArticleProvenance.vue'
import PanoramaViewer from './PanoramaViewer.vue'
import OpenSourceBridge from './OpenSourceBridge.vue'
import ReadingTracker from './ReadingTracker.vue'
import StarLink from './StarLink.vue'
import ArticleStar from './ArticleStar.vue'
import WeChatFollow from './WeChatFollow.vue'
import LanguagePreference from './LanguagePreference.vue'
import DiagramZoom from './DiagramZoom.vue'
import LearningPathNav from './LearningPathNav.vue'
import './custom.css'
import './home-layout.css'
import './navigation-layout.css'

export default {
  extends: DefaultTheme,
  Layout: () => h(UiLayout, null, { default: () => h(DefaultTheme.Layout, null, {
    'home-hero-info-after': () => [h(HomeCatalogAction), h(LanguagePreference)],
    'page-top': () => h('div', { class: 'reader-page-edition' }, [h(LanguagePreference)]),
    'nav-bar-content-after': () => [h(DirectoryMenu), h(UiLocaleSelect), h(StarLink, { class: 'nav-star-link' })],
    'nav-screen-content-before': () => h(ReadingDirectory),
    'doc-before': () => [h(LanguagePreference), h(ArticleProvenance), h(ArticleContext)],
    'doc-footer-before': () => [h(ArticleStar), h(WeChatFollow, { articleOnly: true })],
    'layout-bottom': () => [h(ReadingTracker), h(SiteAnalytics), h(DiagramZoom)]
  }) }),
  enhanceApp({ app, router }) {
    // VitePress intercepts all same-origin HTML links, even outside its mount.
    // On the independent domain /article/ and the product site share an origin.
    // A route that belongs to the other app must load a real document, not a
    // VitePress page module. Preserve the destination query and fragment.
    if (typeof window !== 'undefined') {
      const mount = withBase('/')
      const previous = router.onBeforeRouteChange
      router.onBeforeRouteChange = async (href) => {
        const destination = new URL(href, window.location.href)
        if (destination.origin === window.location.origin && destination.pathname !== mount.replace(/\/$/, '') && !destination.pathname.startsWith(mount)) {
          window.location.assign(destination.href)
          return false
        }
        return previous?.(href)
      }
    }
    app.component('GettingStartedTopic', GettingStartedTopic)
    app.component('ArchitectureGallery', ArchitectureGallery)
    app.component('ArticleReadingBrief', ArticleReadingBrief)
    app.component('RecentArticles', RecentArticles)
    app.component('LearningPathNav', LearningPathNav)
    app.component('WeChatFollow', WeChatFollow)
    app.component('OpenEtfTopic', OpenEtfTopic)
    app.component('OpenEtfTopicEntry', OpenEtfTopicEntry)
    app.component('ChapterCatalog', ChapterCatalog)
    app.component('FlagshipEntry', FlagshipEntry)
    app.component('ContinueReading', ContinueReading)
    app.component('HomeOverview', HomeOverview)
    app.component('HomeReaderTabs', HomeReaderTabs)
    app.component('HomeCuratedReading', HomeCuratedReading)
    app.component('HomeSeriesEntries', HomeSeriesEntries)
    app.component('RecommendedReading', RecommendedReading)
    app.component('PanoramaSeries', PanoramaSeries)
    app.component('EngineeringAtlas', EngineeringAtlas)
    app.component('MeetingPracticeNav', MeetingPracticeNav)
    app.component('FinanceTopic', FinanceTopic)
    app.component('OpenSourceBridge', OpenSourceBridge)
    app.component('PanoramaViewer', PanoramaViewer)
  }
} satisfies Theme



