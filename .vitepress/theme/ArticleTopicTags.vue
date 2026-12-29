<script setup lang="ts">
import { useUi } from './use-ui'
const { t, uiLocale } = useUi()
import { uiLabel } from './ui-theme.mjs'
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { data } from './article-tags.data'
import { articleTopicTags } from './article-context.mjs'
const { page, lang } = useData()
const english = computed(() => lang.value.startsWith('en'))
const tags = computed(() => articleTopicTags(page.value.relativePath, data))
</script>
<template>
  <nav v-if="tags.length" class="article-topic-tags" :aria-label="t('Article tags', '文章标签', '文章標籤')">
    <span>{{ t('TAGS', '文章标签', '文章標籤') }}</span>
    <a v-for="tag in tags" :key="tag.id" :href="withBase((english ? '/en/' : '/') + tag.path)">
      # {{ uiLabel(uiLocale,tag.zh) }}
      <small v-if="tag.id === 'open-source'"> · {{ tag.verification === 'scoped' ? (t('Scoped verification', '有限范围已验证', '有限範圍已驗證')) : (t('Associated · unverified', '有关联 · 未验证', '有關聯 · 未驗證')) }}</small>
    </a>
  </nav>
</template>
