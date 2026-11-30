<script setup lang="ts">
import { watchEffect } from 'vue';
import { useQuasar } from 'quasar';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import {
  formatDocumentTitle,
  resolveMessageKey,
  routeParams,
} from './router/pageMeta';
import { initProcess } from './scripts/init';
import { Page } from './router/routes';
import HeaderView from '@/components/App/HeaderView.vue';
import DrawerView from './components/App/DrawerView.vue';
import FooterView from './components/App/FooterView.vue';

const $q = useQuasar();
const pages: { key: Page; icon: string }[] = [
  { key: 'intro', icon: 'flag' },
  { key: 'features', icon: 'category' },
  { key: 'roadmap', icon: 'timeline' },
  { key: 'support', icon: 'volunteer_activism' },
  // { key: 'q-a', icon: 'help' },
  { key: 'terms', icon: 'gavel' },
];

initProcess(window.navigator.userAgent);

// ページと表示言語に合わせてタブのタイトルを更新する（文言はルート定義の meta.page から取得）
const route = useRoute();
const { t, te } = useI18n();
watchEffect(() => {
  const page = route.meta.page;
  // 存在しないロードマップの項目など，文言が無い場合はサイト名のみにする
  const key = page && resolveMessageKey(page.title, routeParams(route.params));
  document.title = formatDocumentTitle(
    route.path,
    key && te(key) ? t(key) : undefined,
    t('pages.siteName')
  );
});

// 色設定を自動化
$q.dark.set('auto');
</script>

<template>
  <q-layout view="lHh Lpr lFf" class="column">
    <HeaderView :showing-pages="pages.map((val) => val.key)" />
    <DrawerView :showing-pages="pages" />

    <q-page-container style="flex: 1 1 0">
      <router-view />
    </q-page-container>

    <FooterView />
  </q-layout>
</template>
