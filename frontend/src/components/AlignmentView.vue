<script setup lang="ts">
import { ref, onMounted, watch, nextTick } from 'vue';
import type { AlignmentResult, MutationHotspot } from '../types';

const props = defineProps<{
  result: AlignmentResult | null;
  hotspots?: MutationHotspot[] | null;
  highlightPosition?: number | null;
}>();

const canvasRef = ref<HTMLCanvasElement | null>(null);
const scrollContainer = ref<HTMLDivElement | null>(null);

const BASE_COLORS: Record<string, string> = {
  A: '#22c55e',
  T: '#ef4444',
  G: '#3b82f6',
  C: '#eab308',
  '-': '#4b5563'
};

const SEVERITY_BG: Record<string, string> = {
  high: 'rgba(239, 68, 68, 0.15)',
  medium: 'rgba(249, 115, 22, 0.12)',
  low: 'rgba(234, 179, 8, 0.1)'
};

const SEVERITY_BORDER: Record<string, string> = {
  high: 'rgba(239, 68, 68, 0.6)',
  medium: 'rgba(249, 115, 22, 0.5)',
  low: 'rgba(234, 179, 8, 0.4)'
};

function getHotspotAtPosition(pos: number): MutationHotspot | null {
  if (!props.hotspots) return null;
  for (const hs of props.hotspots) {
    if (pos >= hs.start && pos <= hs.end) {
      return hs;
    }
  }
  return null;
}

function drawAlignment() {
  const canvas = canvasRef.value;
  if (!canvas || !props.result) return;

  const { aligned1, aligned2 } = props.result;
  const len = aligned1.length;
  const cellWidth = 12;
  const cellHeight = 22;
  const padding = 10;
  const width = Math.max(len * cellWidth + padding * 2, 600);
  const height = 110;

  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, width, height);

  if (props.hotspots) {
    for (const hs of props.hotspots) {
      const x1 = padding + hs.start * cellWidth;
      const x2 = padding + (hs.end + 1) * cellWidth;
      const bgColor = SEVERITY_BG[hs.severity] || SEVERITY_BG.low;
      const borderColor = SEVERITY_BORDER[hs.severity] || SEVERITY_BORDER.low;

      ctx.fillStyle = bgColor;
      ctx.fillRect(x1, 8, x2 - x1, height - 16);

      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 1;
      ctx.strokeRect(x1 + 0.5, 8.5, x2 - x1 - 1, height - 17);
    }
  }

  if (props.highlightPosition !== undefined && props.highlightPosition !== null) {
    const x = padding + props.highlightPosition * cellWidth;
    ctx.fillStyle = 'rgba(34, 211, 238, 0.3)';
    ctx.fillRect(x, 8, cellWidth, height - 16);
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, 9, cellWidth - 2, height - 18);
  }

  ctx.font = '11px monospace';
  ctx.textAlign = 'center';

  const y1 = 20;
  for (let i = 0; i < len; i++) {
    const x = padding + i * cellWidth;
    const base = aligned1[i];
    const hs = getHotspotAtPosition(i);
    ctx.fillStyle = BASE_COLORS[base] || '#4b5563';
    if (hs && hs.severity === 'high' && base !== '-') {
      ctx.globalAlpha = 1;
    }
    ctx.fillRect(x, y1 - 8, cellWidth - 1, cellHeight);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(base, x + cellWidth / 2, y1 + 6);
  }

  const yMid = 50;
  ctx.font = '10px monospace';
  for (let i = 0; i < len; i++) {
    const x = padding + i * cellWidth;
    const c1 = aligned1[i];
    const c2 = aligned2[i];
    if (c1 === '-' || c2 === '-') {
      ctx.fillStyle = '#6b7280';
      ctx.fillText(' ', x + cellWidth / 2, yMid + 4);
    } else if (c1 === c2) {
      ctx.fillStyle = '#22c55e';
      ctx.fillText('|', x + cellWidth / 2, yMid + 4);
    } else {
      ctx.fillStyle = '#ef4444';
      ctx.fillText('X', x + cellWidth / 2, yMid + 4);
    }
  }

  const y2 = 75;
  for (let i = 0; i < len; i++) {
    const x = padding + i * cellWidth;
    const base = aligned2[i];
    ctx.fillStyle = BASE_COLORS[base] || '#4b5563';
    ctx.fillRect(x, y2 - 8, cellWidth - 1, cellHeight);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(base, x + cellWidth / 2, y2 + 6);
  }

  if (props.hotspots && props.hotspots.length > 0) {
    const barY = height - 5;
    const barHeight = 3;
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(padding, barY, len * cellWidth, barHeight);

    for (const hs of props.hotspots) {
      const bx = padding + hs.start * cellWidth;
      const bw = (hs.end - hs.start + 1) * cellWidth;
      ctx.fillStyle = hs.severity === 'high' ? '#ef4444' : hs.severity === 'medium' ? '#f97316' : '#eab308';
      ctx.fillRect(bx, barY, bw, barHeight);
    }
  }
}

function scrollToPosition(pos: number) {
  nextTick(() => {
    const container = scrollContainer.value;
    const canvas = canvasRef.value;
    if (!container || !canvas) return;
    const cellWidth = 12;
    const padding = 10;
    const targetX = padding + pos * cellWidth - container.clientWidth / 2;
    container.scrollTo({
      left: Math.max(0, targetX),
      behavior: 'smooth'
    });
  });
}

defineExpose({
  scrollToPosition
});

onMounted(() => {
  drawAlignment();
});

watch(() => [props.result, props.hotspots, props.highlightPosition], () => {
  nextTick(() => drawAlignment());
}, { deep: true });
</script>

<template>
  <div class="bg-gray-900 rounded-lg overflow-hidden">
    <div v-if="result" class="space-y-3">
      <div class="flex items-center gap-4 px-4 py-2 bg-gray-800 text-sm">
        <span class="text-gray-400">算法: <span class="text-cyan-400">{{ result.algorithm }}</span></span>
        <span class="text-gray-400">得分: <span class="text-yellow-400 font-bold">{{ result.score }}</span></span>
        <span class="text-gray-400">一致性: <span class="text-green-400 font-bold">{{ result.identity }}%</span></span>
        <span class="text-gray-400">缺口: <span class="text-red-400">{{ result.gaps }}</span></span>
      </div>

      <div class="flex items-center gap-3 px-4 text-xs text-gray-500 flex-wrap">
        <span class="flex items-center gap-1"><span class="inline-block w-3 h-3 rounded" style="background:#22c55e"></span> A</span>
        <span class="flex items-center gap-1"><span class="inline-block w-3 h-3 rounded" style="background:#ef4444"></span> T</span>
        <span class="flex items-center gap-1"><span class="inline-block w-3 h-3 rounded" style="background:#3b82f6"></span> G</span>
        <span class="flex items-center gap-1"><span class="inline-block w-3 h-3 rounded" style="background:#eab308"></span> C</span>
        <span class="flex items-center gap-1"><span class="inline-block w-3 h-3 rounded" style="background:#4b5563"></span> Gap</span>
        <span class="ml-2 text-green-500">| 匹配</span>
        <span class="text-red-500">X 错配</span>
        <span v-if="hotspots && hotspots.length > 0" class="ml-4 flex items-center gap-3">
          <span class="text-gray-400">热区:</span>
          <span class="flex items-center gap-1"><span class="inline-block w-3 h-3 rounded" style="background:rgba(239,68,68,0.4);border:1px solid rgba(239,68,68,0.6)"></span> 高</span>
          <span class="flex items-center gap-1"><span class="inline-block w-3 h-3 rounded" style="background:rgba(249,115,22,0.3);border:1px solid rgba(249,115,22,0.5)"></span> 中</span>
          <span class="flex items-center gap-1"><span class="inline-block w-3 h-3 rounded" style="background:rgba(234,179,8,0.2);border:1px solid rgba(234,179,8,0.4)"></span> 低</span>
        </span>
      </div>

      <div ref="scrollContainer" class="overflow-x-auto px-4 pb-3">
        <canvas ref="canvasRef" class="block"></canvas>
      </div>
    </div>

    <div v-else class="flex items-center justify-center py-12 text-gray-600 text-sm">
      请选择两个序列并运行比对以查看结果
    </div>
  </div>
</template>
