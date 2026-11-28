<script setup lang="ts">
import { computed } from 'vue';
import { useQuasar } from 'quasar';
import { RoadmapCategory, roadmapCategories } from '@/roadmap/roadmap';

/**
 * ロードマップの項目の種別を示すアイコン（種別の色の枠で囲む）
 *
 * @prop category 項目の種別
 * @prop withLabel アイコンの右に種別名を表示するか（省略時はアイコンのみ）
 */
interface Prop {
  category: RoadmapCategory;
  withLabel?: boolean;
}
const prop = defineProps<Prop>();

const $q = useQuasar();
const style = computed(() => roadmapCategories[prop.category]);
/** 背景の明るさに合わせた種別の色 */
const color = computed(() =>
  $q.dark.isActive ? style.value.color.dark : style.value.color.light
);
</script>

<template>
  <span
    class="row inline no-wrap items-center category"
    :style="{ '--category-color': color }"
  >
    <span class="row flex-center icon-frame">
      <q-icon :name="style.icon" size="1.1rem" />
    </span>
    <span v-if="withLabel" class="q-ml-xs label">
      {{ $t(`roadmap.categories.${category}`) }}
    </span>
    <!-- アイコンのみの場合も，スクリーンリーダーには種別名を読み上げさせる -->
    <span v-else class="sr-only">
      {{ $t(`roadmap.categories.${category}`) }}
    </span>
  </span>
</template>

<style scoped lang="scss">
.category {
  color: var(--category-color);
}

.icon-frame {
  width: 2rem;
  height: 2rem;
  flex-shrink: 0;
  border: 2px solid var(--category-color);
  border-radius: 50%;
}

.label {
  font-family: 'Genokaku JP';
  font-size: 0.8rem;
  font-weight: 600;
}
</style>
