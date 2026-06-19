<script setup lang="ts">
import { ref, computed } from 'vue';
import type { HotspotAnalysisResult, MutationHotspot, HotspotDetectionOptions } from '../types';
import { useSequenceStore } from '../store/sequence';

const props = defineProps<{
  result: HotspotAnalysisResult | null;
  onNavigate?: (hotspot: MutationHotspot) => void;
}>();

const emit = defineEmits<{
  (e: 'navigate', hotspot: MutationHotspot): void;
}>();

const store = useSequenceStore();
const expandedId = ref<string | null>(null);
const showOptions = ref(false);

const localWindowSize = ref(store.hotspotOptions.windowSize ?? 20);
const localHighThreshold = ref((store.hotspotOptions.highThreshold ?? 0.4) * 100);
const localMediumThreshold = ref((store.hotspotOptions.mediumThreshold ?? 0.25) * 100);
const localLowThreshold = ref((store.hotspotOptions.lowThreshold ?? 0.15) * 100);

const sortedHotspots = computed(() => {
  if (!props.result) return [];
  return [...props.result.hotspots].sort((a, b) => {
    const severityOrder = { high: 0, medium: 1, low: 2 };
    if (severityOrder[a.severity] !== severityOrder[b.severity]) {
      return severityOrder[a.severity] - severityOrder[b.severity];
    }
    return b.diffRate - a.diffRate;
  });
});

const severityBadgeClass = (severity: string) => {
  switch (severity) {
    case 'high':
      return 'bg-red-500/20 text-red-400 border-red-500/50';
    case 'medium':
      return 'bg-orange-500/20 text-orange-400 border-orange-500/50';
    case 'low':
      return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50';
    default:
      return 'bg-gray-500/20 text-gray-400 border-gray-500/50';
  }
};

const severityLabel = (severity: string) => {
  switch (severity) {
    case 'high':
      return '高风险';
    case 'medium':
      return '中风险';
    case 'low':
      return '低风险';
    default:
      return '未知';
  }
};

const severityBgClass = (severity: string) => {
  switch (severity) {
    case 'high':
      return 'bg-red-900/30 border-red-700/50';
    case 'medium':
      return 'bg-orange-900/20 border-orange-700/40';
    case 'low':
      return 'bg-yellow-900/15 border-yellow-700/30';
    default:
      return 'bg-gray-800 border-gray-700';
  }
};

function toggleExpand(id: string) {
  expandedId.value = expandedId.value === id ? null : id;
}

function handleNavigate(hotspot: MutationHotspot) {
  emit('navigate', hotspot);
  props.onNavigate?.(hotspot);
}

function applyOptions() {
  const options: HotspotDetectionOptions = {
    windowSize: localWindowSize.value,
    highThreshold: localHighThreshold.value / 100,
    mediumThreshold: localMediumThreshold.value / 100,
    lowThreshold: localLowThreshold.value / 100
  };
  store.setHotspotOptions(options);
  showOptions.value = false;
}

function resetOptions() {
  localWindowSize.value = 20;
  localHighThreshold.value = 40;
  localMediumThreshold.value = 25;
  localLowThreshold.value = 15;
  store.setHotspotOptions({
    windowSize: 20,
    highThreshold: 0.4,
    mediumThreshold: 0.25,
    lowThreshold: 0.15
  });
}
</script>

<template>
  <div class="bg-gray-900 rounded-lg overflow-hidden border border-gray-700">
    <div v-if="result" class="space-y-3">
      <div class="px-4 py-3 bg-gray-800 border-b border-gray-700 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="flex items-center gap-2">
            <svg class="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span class="text-sm font-semibold text-gray-200">突变热区预警</span>
          </div>
          <span
            v-if="result.hotspotCount > 0"
            class="px-2 py-0.5 text-xs rounded-full border"
            :class="result.highSeverityCount > 0 ? 'bg-red-500/20 text-red-400 border-red-500/50' : result.mediumSeverityCount > 0 ? 'bg-orange-500/20 text-orange-400 border-orange-500/50' : 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50'"
          >
            {{ result.hotspotCount }} 个热区
          </span>
        </div>
        <button
          @click="showOptions = !showOptions"
          class="px-2 py-1 text-xs text-gray-400 hover:text-gray-200 hover:bg-gray-700 rounded transition-colors flex items-center gap-1"
        >
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          设置
        </button>
      </div>

      <div v-if="showOptions" class="px-4 py-3 bg-gray-850 border-b border-gray-700 space-y-3" style="background-color: #1a2234;">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs text-gray-400 mb-1">
              窗口大小: <span class="text-cyan-400">{{ localWindowSize }}</span> bp
            </label>
            <input
              v-model.number="localWindowSize"
              type="range"
              min="10"
              max="100"
              step="5"
              class="w-full accent-emerald-500"
            />
          </div>
          <div>
            <label class="block text-xs text-gray-400 mb-1">
              高风险阈值: <span class="text-red-400">{{ localHighThreshold }}%</span>
            </label>
            <input
              v-model.number="localHighThreshold"
              type="range"
              min="20"
              max="80"
              step="5"
              class="w-full accent-red-500"
            />
          </div>
          <div>
            <label class="block text-xs text-gray-400 mb-1">
              中风险阈值: <span class="text-orange-400">{{ localMediumThreshold }}%</span>
            </label>
            <input
              v-model.number="localMediumThreshold"
              type="range"
              min="10"
              max="60"
              step="5"
              class="w-full accent-orange-500"
            />
          </div>
          <div>
            <label class="block text-xs text-gray-400 mb-1">
              低风险阈值: <span class="text-yellow-400">{{ localLowThreshold }}%</span>
            </label>
            <input
              v-model.number="localLowThreshold"
              type="range"
              min="5"
              max="40"
              step="5"
              class="w-full accent-yellow-500"
            />
          </div>
        </div>
        <div class="flex items-center gap-2">
          <button
            @click="applyOptions"
            class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs rounded transition-colors"
          >
            应用设置
          </button>
          <button
            @click="resetOptions"
            class="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-gray-200 text-xs rounded transition-colors border border-gray-600"
          >
            重置默认
          </button>
        </div>
      </div>

      <div class="px-4 py-2 grid grid-cols-4 gap-3 text-xs">
        <div class="bg-gray-800 rounded p-2 text-center">
          <div class="text-gray-500">总长度</div>
          <div class="text-cyan-400 font-bold">{{ result.totalPositions }} bp</div>
        </div>
        <div class="bg-gray-800 rounded p-2 text-center">
          <div class="text-gray-500">总差异率</div>
          <div class="text-yellow-400 font-bold">{{ result.overallDiffRate }}%</div>
        </div>
        <div class="bg-gray-800 rounded p-2 text-center">
          <div class="text-gray-500">错配数</div>
          <div class="text-red-400 font-bold">{{ result.totalMismatches }}</div>
        </div>
        <div class="bg-gray-800 rounded p-2 text-center">
          <div class="text-gray-500">缺口数</div>
          <div class="text-purple-400 font-bold">{{ result.totalGaps }}</div>
        </div>
      </div>

      <div class="px-4 py-2 flex items-center gap-4 text-xs">
        <div class="flex items-center gap-1.5">
          <span class="inline-block w-3 h-3 rounded bg-red-500"></span>
          <span class="text-gray-400">高风险</span>
          <span class="text-red-400 font-bold">{{ result.highSeverityCount }}</span>
        </div>
        <div class="flex items-center gap-1.5">
          <span class="inline-block w-3 h-3 rounded bg-orange-500"></span>
          <span class="text-gray-400">中风险</span>
          <span class="text-orange-400 font-bold">{{ result.mediumSeverityCount }}</span>
        </div>
        <div class="flex items-center gap-1.5">
          <span class="inline-block w-3 h-3 rounded bg-yellow-500"></span>
          <span class="text-gray-400">低风险</span>
          <span class="text-yellow-400 font-bold">{{ result.lowSeverityCount }}</span>
        </div>
      </div>

      <div v-if="sortedHotspots.length === 0" class="px-4 py-8 text-center">
        <svg class="w-12 h-12 mx-auto text-green-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div class="text-green-400 text-sm font-medium">未检测到显著突变热区</div>
        <div class="text-gray-500 text-xs mt-1">序列整体差异分布较为均匀</div>
      </div>

      <div v-else class="px-4 pb-3 space-y-2 max-h-96 overflow-y-auto">
        <div
          v-for="hotspot in sortedHotspots"
          :key="hotspot.id"
          class="rounded-lg border overflow-hidden transition-all"
          :class="severityBgClass(hotspot.severity)"
        >
          <div
            class="px-3 py-2 flex items-center justify-between cursor-pointer hover:bg-white/5"
            @click="toggleExpand(hotspot.id)"
          >
            <div class="flex items-center gap-2">
              <span
                class="px-2 py-0.5 text-xs rounded border font-medium"
                :class="severityBadgeClass(hotspot.severity)"
              >
                {{ severityLabel(hotspot.severity) }}
              </span>
              <span class="text-xs text-gray-400 font-mono">{{ hotspot.id }}</span>
            </div>
            <div class="flex items-center gap-4 text-xs">
              <div class="text-gray-400">
                位置: <span class="text-cyan-400 font-mono">{{ hotspot.start + 1 }}-{{ hotspot.end + 1 }}</span>
              </div>
              <div class="text-gray-400">
                长度: <span class="text-gray-200">{{ hotspot.length }} bp</span>
              </div>
              <div class="text-gray-400">
                差异率: <span class="font-bold" :class="hotspot.severity === 'high' ? 'text-red-400' : hotspot.severity === 'medium' ? 'text-orange-400' : 'text-yellow-400'">{{ hotspot.diffRate }}%</span>
              </div>
              <svg
                class="w-4 h-4 text-gray-500 transition-transform"
                :class="{ 'rotate-180': expandedId === hotspot.id }"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          <div v-if="expandedId === hotspot.id" class="px-3 py-3 border-t border-gray-700/50 space-y-3">
            <div class="grid grid-cols-3 gap-2 text-xs">
              <div class="bg-gray-900/50 rounded p-2">
                <div class="text-gray-500">差异总数</div>
                <div class="text-red-400 font-bold">{{ hotspot.totalDiffs }}</div>
              </div>
              <div class="bg-gray-900/50 rounded p-2">
                <div class="text-gray-500">碱基错配</div>
                <div class="text-orange-400 font-bold">{{ hotspot.mismatchCount }}</div>
              </div>
              <div class="bg-gray-900/50 rounded p-2">
                <div class="text-gray-500">插入/缺失</div>
                <div class="text-purple-400 font-bold">{{ hotspot.gapCount }}</div>
              </div>
            </div>

            <div>
              <div class="text-xs text-gray-400 mb-1">序列 1 片段</div>
              <div class="bg-gray-900 rounded p-2 font-mono text-xs overflow-x-auto">
                <template v-for="(char, idx) in hotspot.seq1Fragment" :key="'s1-' + idx">
                  <span
                    :class="{
                      'text-red-400 bg-red-500/20': char !== '-' && char !== hotspot.seq2Fragment[idx],
                      'text-gray-500 bg-gray-700/50': char === '-',
                      'text-green-400': char !== '-' && char === hotspot.seq2Fragment[idx]
                    }"
                  >{{ char }}</span>
                </template>
              </div>
            </div>

            <div>
              <div class="text-xs text-gray-400 mb-1">序列 2 片段</div>
              <div class="bg-gray-900 rounded p-2 font-mono text-xs overflow-x-auto">
                <template v-for="(char, idx) in hotspot.seq2Fragment" :key="'s2-' + idx">
                  <span
                    :class="{
                      'text-red-400 bg-red-500/20': char !== '-' && char !== hotspot.seq1Fragment[idx],
                      'text-gray-500 bg-gray-700/50': char === '-',
                      'text-green-400': char !== '-' && char === hotspot.seq1Fragment[idx]
                    }"
                  >{{ char }}</span>
                </template>
              </div>
            </div>

            <div class="flex items-center justify-between">
              <div class="text-xs text-gray-500">
                建议: <span class="text-gray-300">请重点复核该区域的测序质量及比对准确性</span>
              </div>
              <button
                @click.stop="handleNavigate(hotspot)"
                class="px-3 py-1 bg-cyan-600 hover:bg-cyan-700 text-white text-xs rounded transition-colors flex items-center gap-1"
              >
                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                查看比对
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="flex flex-col items-center justify-center py-12 text-gray-600">
      <svg class="w-10 h-10 mb-2 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
      <div class="text-sm">运行序列比对后自动检测突变热区</div>
    </div>
  </div>
</template>
