<script setup lang="ts">
import { RoadmapItem } from '@/roadmap/roadmap';
import RoadmapCategoryIcon from './RoadmapCategoryIcon.vue';

/**
 * ロードマップの一覧に表示する項目（種別のアイコンとタイトルのみ）
 *
 * 説明は詳細ページ（`/roadmap/{id}`）に任せ，一覧では何が更新されたかを端的に示す
 *
 * @prop item 表示するロードマップの項目
 */
interface Prop {
  item: RoadmapItem;
}
defineProps<Prop>();
</script>

<template>
  <RouterLink
    :to="`/roadmap/${item.id}`"
    class="row no-wrap items-center full-height q-px-md q-py-sm item"
  >
    <RoadmapCategoryIcon :category="item.category" />
    <span class="col q-mx-md title">
      {{ $t(`roadmap.items.${item.id}.title`) }}
    </span>
    <q-icon name="navigate_next" size="1.4rem" class="arrow" />
  </RouterLink>
</template>

<style scoped lang="scss">
.item {
  color: inherit;
  text-decoration: none;
  border: 1px solid var(--ss-border);
  border-radius: 5px;
  transition: border-color 0.2s;
}

.body--dark .item {
  background-color: $dark;
}

.body--light .item {
  background-color: white;
}

// リンクであることが分かるよう，ホバー時・フォーカス時に枠と矢印をテーマ色にする
.item:hover,
.item:focus-visible {
  border-color: var(--ss-accent);
}

.item:hover .arrow,
.item:focus-visible .arrow {
  color: var(--ss-accent);
}

.title {
  font-family: 'Genokaku JP';
  font-size: 0.95rem;
  font-weight: 600;
  line-height: 1.4rem;
  // 単語の途中で改行されにくくしつつ，長い英単語は折り返す
  overflow-wrap: anywhere;
}

.arrow {
  opacity: 0.7;
}

@media (prefers-reduced-motion: reduce) {
  .item {
    transition: none;
  }
}
</style>
