<script setup lang="ts">
import { RoadmapItem } from '@/roadmap/roadmap';
import SsRouterBtn from '@/components/utils/base/btns/ssRouterBtn.vue';
import SsCard from '@/components/utils/base/ssCard.vue';
import RoadmapCategoryIcon from './RoadmapCategoryIcon.vue';

/**
 * ロードマップの一覧に表示する主要な項目（`major`）のカード
 *
 * 先頭の画像を上に置き，機能一覧ページのカードと同じく SsCard の右下に詳細ページへのボタン（SsRouterBtn）を置く。
 * 左端の縦線と画像で主要でない項目と区別する。並べたカードの高さをそろえ，ボタンはカードの下端に置く（SsCard の `fill`）
 *
 * @prop item 表示するロードマップの項目（`major` が true のもの）
 */
interface Prop {
  item: RoadmapItem;
}
defineProps<Prop>();
</script>

<template>
  <SsCard fill line-color="primary">
    <!-- 画面の文字が読めるよう，画像は縮小しすぎずカードの幅いっぱいに表示する（スマホ幅でも切り抜かない） -->
    <q-img
      v-if="item.media?.[0]"
      :src="item.media[0].src"
      :ratio="16 / 10"
      fit="cover"
      position="0 0"
      class="thumbnail"
      alt=""
    />
    <div class="row no-wrap items-center q-my-md">
      <RoadmapCategoryIcon :category="item.category" />
      <span class="col q-ml-md card-title">
        {{ $t(`roadmap.items.${item.id}.title`) }}
      </span>
    </div>

    <template #actions>
      <SsRouterBtn :to="`/roadmap/${item.id}`">
        {{ $t('roadmap.detailBtn') }}
      </SsRouterBtn>
    </template>
  </SsCard>
</template>

<style scoped lang="scss">
.thumbnail {
  border-radius: 3px;
  border: 1px solid var(--ss-border);
}

.card-title {
  overflow-wrap: anywhere;
}
</style>
