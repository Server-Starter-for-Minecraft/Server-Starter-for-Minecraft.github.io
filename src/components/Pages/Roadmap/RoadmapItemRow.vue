<script setup lang="ts">
import { computed } from 'vue';
import { appIssueUrl, RoadmapItem } from '@/roadmap/roadmap';
import SsTooltip from '@/components/utils/base/ssTooltip.vue';
import RoadmapCategoryIcon from './RoadmapCategoryIcon.vue';

/**
 * ロードマップの一覧に表示する主要でない項目（種別のアイコンとタイトルのみの1行）
 *
 * 本体の Issue / PR（`issues` の先頭）が登録されていれば，新しいタブで開くリンクにする。
 * 説明（`summary`）はホバー時のツールチップに表示し，スクリーンリーダーには行の文言として読み上げさせる
 *
 * @prop item 表示するロードマップの項目
 */
interface Prop {
  item: RoadmapItem;
}
const prop = defineProps<Prop>();

/** リンク先の Issue / PR の URL（登録されていない場合は undefined） */
const issueUrl = computed(() => {
  const no = prop.item.issues?.[0];
  return no === undefined ? undefined : appIssueUrl(no);
});
</script>

<template>
  <component
    :is="issueUrl ? 'a' : 'div'"
    v-bind="
      issueUrl
        ? { href: issueUrl, target: '_blank', rel: 'noopener noreferrer' }
        : {}
    "
    class="row no-wrap items-center full-height q-px-md q-py-sm item"
    :class="{ 'item--link': issueUrl }"
  >
    <RoadmapCategoryIcon :category="item.category" />
    <span class="col q-mx-md title">
      {{ $t(`roadmap.items.${item.id}.title`) }}
    </span>
    <span class="sr-only">
      {{ $t(`roadmap.items.${item.id}.summary`) }}
      <template v-if="issueUrl">{{ $t('roadmap.openIssue') }}</template>
    </span>
    <q-icon v-if="issueUrl" name="open_in_new" size="1.1rem" class="arrow" />
    <SsTooltip max-width="20rem" font-size=".8rem">
      {{ $t(`roadmap.items.${item.id}.summary`) }}
    </SsTooltip>
  </component>
</template>

<style scoped lang="scss">
.item {
  color: inherit;
  text-decoration: none;
  border: 1px solid var(--ss-border);
  border-radius: 5px;
  transition: border-color 0.2s;
}

// リンクであることが分かるよう，ホバー時・フォーカス時に枠と矢印をテーマ色にする
.item--link:hover,
.item--link:focus-visible {
  border-color: var(--ss-accent);
}

.item--link:hover .arrow,
.item--link:focus-visible .arrow {
  color: var(--ss-accent);
}

.title {
  font-family: 'Genokaku JP';
  font-size: 0.9rem;
  font-weight: 600;
  line-height: 1.4rem;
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
