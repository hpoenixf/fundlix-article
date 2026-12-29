<script setup lang="ts">
import { useUi } from './use-ui'
const { t } = useUi()
import { computed } from 'vue'
import { useData } from 'vitepress'
import { articleEvidence } from './article-context.mjs'

type Evidence = { implementation?: string; scoped?: string; live?: string }
const { frontmatter, lang } = useData()
const evidence = computed(() => articleEvidence(frontmatter.value) as Evidence | undefined)
const english = computed(() => lang.value.startsWith('en'))
</script>

<template>
  <aside v-if="evidence"
        class="article-evidence" :aria-label="t('Evidence scope reported in this article', '本文披露的证据范围', '本文披露的證據範圍')">
    <strong class="article-evidence-label">{{ t('Evidence in this article', '本文证据范围', '本文證據範圍') }}</strong>
    <span v-if="evidence.implementation" class="article-evidence-item">
      <b>{{ t('Implementation', '实现', '實現') }}</b> {{ evidence.implementation }}
    </span>
    <span v-if="evidence.scoped" class="article-evidence-item">
      <b>{{ t('Scoped checks', '限定验证', '限定驗證') }}</b> {{ evidence.scoped }}
    </span>
    <span v-if="evidence.live" class="article-evidence-item">
      <b>{{ t('Live evidence', '真实效果', '真實效果') }}</b> {{ evidence.live }}
    </span>
  </aside>
</template>
