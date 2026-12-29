<script setup lang="ts">
import { useUi } from './use-ui'
const { t } = useUi()
import { useData } from 'vitepress'
import { computed } from 'vue'
import StarLink from './StarLink.vue'
import { ARTICLE_SITE_URL } from '../../publication-profile.mjs'

const { page, lang } = useData()
const isArticle = computed(() => /^(?:en\/)?articles\//.test(page.value.relativePath))
const feedbackUrl = computed(() => 'https://github.com/hpoenixf/fundlix-article/issues/new?title=' +
  encodeURIComponent('Reader feedback: ' + page.value.relativePath) + '&body=' +
  encodeURIComponent('Page: ' + ARTICLE_SITE_URL + page.value.relativePath.replace(/\.md$/, '') + '\n\nWhat was unclear or needs correction?\n'))
</script>

<template>
  <aside v-if="isArticle" class="article-star" :aria-label="t('Support this library', '支持工程手记', '支持工程手記')">
    <div>
      <strong>{{ t('Found this useful?', '这篇笔记对你有帮助吗？', '這篇筆記對你有幫助嗎？') }}</strong>
      <p>{{ t('Star the repository on GitHub to support more engineering articles.', '欢迎到 GitHub 点个 Star，支持我们继续分享 Agent 的工程实践。', '歡迎到 GitHub 點個 Star，支持我們繼續分享 Agent 的工程實踐。') }}</p>
    </div>
    <div class="article-star__actions">
      <a :href="feedbackUrl" target="_blank" rel="noopener noreferrer">{{ t('Report unclear or incorrect content ↗', '哪里没讲清 / 发现错误 ↗', '哪裡沒講清 / 發現錯誤 ↗') }}</a>
      <StarLink />
    </div>
  </aside>
</template>
