<script setup lang="ts">
import { RoadmapItem } from '@/roadmap/roadmap';
import SsRouterBtn from '@/components/utils/base/btns/ssRouterBtn.vue';
import SsCard from '@/components/utils/base/ssCard.vue';
import RoadmapCategoryIcon from './RoadmapCategoryIcon.vue';

/**
 * ロードマップの一覧に表示する主要な項目（`major`）のカード
 *
 * 機能一覧ページのカードと同じく SsCard の右下に詳細ページへのボタン（SsRouterBtn）を置き，
 * 左端の縦線と先頭の画像（小さなサムネイル）で主要でない項目と区別する。
 * 並べたカードの高さがそろうよう，画像とボタンの行はカードの下端に置く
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
    <div class="row no-wrap items-center">
      <RoadmapCategoryIcon :category="item.category" />
      <span class="col q-ml-md card-title">
        {{ $t(`roadmap.items.${item.id}.title`) }}
      </span>
    </div>

    <!-- タイトルの幅を確保するため，画像と詳細ボタンはタイトルの下の行に並べる -->
    <div class="row no-wrap items-end bottom-row">
      <q-img
        v-if="item.media?.[0]"
        :src="item.media[0].src"
        :ratio="16 / 10"
        fit="cover"
        position="0 0"
        class="thumbnail"
        alt=""
      />
      <SsRouterBtn :to="`/roadmap/${item.id}`" class="q-ml-auto detail-btn">
        {{ $t('roadmap.detailBtn') }}
      </SsRouterBtn>
    </div>
  </SsCard>
</template>

<style scoped lang="scss">
// 一覧でカードが大きくなりすぎないよう，画像は小さなサムネイルとして表示する
// 幅が足りない場合は詳細ボタンではなく画像を縮める
.thumbnail {
  flex: 0 1 8rem;
  min-width: 0;
  border-radius: 3px;
  border: 1px solid var(--ss-border);
}

// 並べたカードのうちタイトルが短い方も，画像とボタンの行を下端にそろえる
.bottom-row {
  margin-top: auto;
  padding-top: 0.5rem;
}

.detail-btn {
  flex-shrink: 0;
}

.card-title {
  overflow-wrap: anywhere;
}
</style>
