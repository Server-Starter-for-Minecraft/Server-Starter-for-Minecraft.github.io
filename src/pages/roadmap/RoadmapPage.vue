<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import {
  formatReleaseDate,
  groupRoadmapItems,
  RoadmapStatus,
  roadmapItems,
} from '@/roadmap/roadmap';
import RoadmapItemRow from '@/components/Pages/Roadmap/RoadmapItemRow.vue';
import RoadmapMajorCard from '@/components/Pages/Roadmap/RoadmapMajorCard.vue';
import RoadmapStatusBadge from '@/components/Pages/Roadmap/RoadmapStatusBadge.vue';
import SsTitle from '@/components/utils/base/texts/ssTitle.vue';

const { locale } = useI18n();
const groups = groupRoadmapItems(roadmapItems);

/** タイムライン上のアイコン（進捗状況ごと） */
const statusIcons: Record<RoadmapStatus, string> = {
  released: 'check',
  developing: 'construction',
  planned: 'lightbulb',
};
</script>

<template>
  <div>
    <SsTitle>{{ $t('roadmap.title') }}</SsTitle>
  </div>

  <!--
    バージョンごとのタイムライン
    画面の幅によらず左端に線と目印を置き，その右に見出しと項目を並べる（スマホ幅でも同じ構成）
  -->
  <div>
    <section
      v-for="group in groups"
      :key="group.version ?? 'planned'"
      class="group"
      :class="`group--${group.status}`"
    >
      <span class="row flex-center marker">
        <q-icon :name="statusIcons[group.status]" size="1.1rem" />
      </span>

      <div class="row items-center q-gutter-x-sm q-gutter-y-xs header">
        <h2 class="version">
          {{ group.version ? `v${group.version}` : $t('roadmap.planned') }}
        </h2>
        <RoadmapStatusBadge
          v-if="group.version"
          :status="group.status"
          :version="group.version"
          hide-version
        />
        <span v-if="group.releasedAt" class="date">
          {{
            $t('roadmap.releasedAt', {
              date: formatReleaseDate(group.releasedAt, locale),
            })
          }}
        </span>
      </div>

      <p v-if="!group.version" class="q-mt-sm q-mb-none note">
        {{ $t('roadmap.plannedDesc') }}
      </p>
      <!-- 主要な項目は画像付きのカードで強調し，それ以外はタイトルのみの行で控えめに並べる -->
      <div v-if="group.majorItems.length" class="row q-col-gutter-md q-mt-none">
        <div
          v-for="item in group.majorItems"
          :key="item.id"
          class="col-12 col-md-6"
        >
          <RoadmapMajorCard :item="item" />
        </div>
      </div>
      <div v-if="group.otherItems.length" class="row q-col-gutter-sm q-mt-sm">
        <div
          v-for="item in group.otherItems"
          :key="item.id"
          class="col-12 col-md-6"
        >
          <RoadmapItemRow :item="item" />
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
// 目印の大きさと，目印・線の左端からの位置
$marker-size: 2.2rem;

.group {
  position: relative;
  padding-left: calc(#{$marker-size} + 1rem);
  padding-bottom: 2.5rem;
}

// 目印の下から次のバージョンの目印までを結ぶ線（最後のバージョンには引かない）
.group:not(:last-child)::before {
  content: '';
  position: absolute;
  top: $marker-size;
  bottom: 0;
  left: calc(#{$marker-size} / 2 - 1px);
  width: 2px;
  background-color: var(--ss-border);
}

// 目印は色付きの面にせず，枠線とアイコンに色を付ける
.marker {
  position: absolute;
  top: 0;
  left: 0;
  width: $marker-size;
  height: $marker-size;
  border: 2px solid var(--ss-muted);
  border-radius: 50%;
  color: var(--ss-muted);
}

.group--released .marker {
  border-color: var(--ss-accent);
  color: var(--ss-accent);
}

// 見出しの1行目を目印の高さの中央にそろえる
.header {
  min-height: $marker-size;
}

// 左・上の余白は親の q-gutter に任せ，下の既定の余白のみ取り除く
.version {
  margin-bottom: 0;
  font-family: 'Genokaku JP';
  font-size: 1.3rem;
  font-weight: 600;
  line-height: $marker-size;
}

.date {
  font-family: 'Genokaku JP';
  font-size: 0.8rem;
  opacity: 0.72;
}

.note {
  font-size: 0.9rem;
  opacity: 0.72;
}
</style>
