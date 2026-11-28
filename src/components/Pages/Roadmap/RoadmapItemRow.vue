<script setup lang="ts">
import { computed } from 'vue';
import { appIssueUrl, RoadmapItem } from '@/roadmap/roadmap';
import SsLinkBtn from '@/components/utils/base/btns/ssLinkBtn.vue';
import SsCard from '@/components/utils/base/ssCard.vue';
import SsTooltip from '@/components/utils/base/ssTooltip.vue';
import RoadmapCategoryIcon from './RoadmapCategoryIcon.vue';

/**
 * ロードマップの一覧に表示する主要でない項目（種別のアイコンとタイトルのみ）
 *
 * 規約ページの項目と同じく SsCard で表示し，押せる部分は右端のリンクアイコンのみとする。
 * 本体の Issue / PR（`issues` の先頭）が登録されていれば，そのページを新しいタブで開くアイコンを置く。
 * 説明（`summary`）はホバー時のツールチップに表示し，スクリーンリーダーには本文として読み上げさせる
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
  <SsCard fill>
    <div class="row no-wrap items-center">
      <RoadmapCategoryIcon :category="item.category" />
      <span class="col q-mx-md card-title">
        {{ $t(`roadmap.items.${item.id}.title`) }}
      </span>
      <span class="sr-only">{{ $t(`roadmap.items.${item.id}.summary`) }}</span>
      <SsLinkBtn
        v-if="issueUrl"
        :url="issueUrl"
        rel="noopener noreferrer"
        :aria-label="$t('roadmap.openIssue')"
      />
    </div>
    <SsTooltip max-width="20rem" font-size=".8rem">
      {{ $t(`roadmap.items.${item.id}.summary`) }}
    </SsTooltip>
  </SsCard>
</template>

<style scoped lang="scss">
.card-title {
  overflow-wrap: anywhere;
}
</style>
