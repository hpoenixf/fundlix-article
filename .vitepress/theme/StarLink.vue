<script setup lang="ts">
import { useUi } from './use-ui'
const { t } = useUi()
</script>
<template>
  <a class="star-link" href="https://github.com/hpoenixf/fundlix-article" target="_blank" rel="noopener noreferrer" :aria-label="t('Star fundlix-article on GitHub (opens a new tab)','前往 GitHub 为 fundlix-article 点 Star（新标签页打开）','前往 GitHub 為 fundlix-article 點 Star（於新分頁開啟）')">
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="m12 3 2.78 5.63L21 9.54l-4.5 4.39 1.06 6.2L12 17.2l-5.56 2.93 1.06-6.2L3 9.54l6.22-.91L12 3Z" />
    </svg>
    <span><span class="star-link-github">GitHub </span>Star</span>
    <span class="star-link-arrow" aria-hidden="true">↗</span>
  </a>
</template>
