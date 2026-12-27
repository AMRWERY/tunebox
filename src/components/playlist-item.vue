<template>
  <li
    ref="root"
    :style="{ '--i': Math.min(index, 12) }"
    class="group relative flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-300 before:absolute before:inset-y-2 before:left-0 before:w-1 before:origin-center before:rounded-full before:bg-emerald-500 before:transition-transform before:duration-300 hover:bg-slate-100 dark:hover:bg-gray-800"
    :class="[
      isCurrent
        ? 'translate-x-1 bg-emerald-50 before:scale-y-100 dark:bg-emerald-950/60'
        : 'before:scale-y-0',
      selectedIds.includes(track.id)
        ? 'ring-1 ring-emerald-300 dark:ring-emerald-700'
        : 'ring-0',
    ]"
  >
    <input
      v-model="selectedIds"
      type="checkbox"
      :value="track.id"
      class="row-check size-4 accent-emerald-500"
      :aria-label="`Select ${track.name}`"
    />

    <span
      class="flex h-4 w-5 items-end justify-center text-xs tabular-nums text-slate-400"
      :class="{ 'text-emerald-500 font-bold': isCurrent }"
    >
      <span
        v-if="isCurrent && playing"
        class="flex h-4 items-end gap-0.5"
        aria-label="Playing"
      >
        <span class="eq-bar"></span>
        <span class="eq-bar"></span>
        <span class="eq-bar"></span>
      </span>
      <template v-else>{{ index + 1 }}</template>
    </span>

    <VButton
      variant="plain"
      size="none"
      :rounded="false"
      class="min-w-0 flex-1 justify-start text-left text-sm"
      :class="{
        'font-semibold text-emerald-600 dark:text-emerald-400': isCurrent,
      }"
      @click="select(track.id)"
    >
      <span class="truncate">{{ track.name }}</span>
      <span
        v-if="track.artist"
        class="ml-2 hidden shrink-0 truncate text-xs font-normal text-slate-500 sm:inline dark:text-slate-400"
      >
        {{ track.artist }}
      </span>
    </VButton>

    <VButton
      variant="danger-ghost"
      size="xs"
      class="opacity-0 focus:opacity-100 group-hover:opacity-100"
      :aria-label="`Remove ${track.name}`"
      @click="removeTrack(track.id)"
    >
      <app-icon name="close-icon" class="size-4" />
    </VButton>
  </li>
</template>

<script lang="ts" setup>
import type { Track } from "@/types";

const props = defineProps<{ track: Track; index: number }>();

const store = usePlayerStore();
const { currentId, playing, selectedIds } = storeToRefs(store);
const { select, removeTrack } = store;

const isCurrent = computed(() => props.track.id === currentId.value);

const root = ref<HTMLElement>();

// Keeps the playing song in view: scrolls only the list, never the page.
const scrollToSelf = () => {
  const el = root.value;
  const list = el?.parentElement;
  if (!el || !list) return;
  const e = el.getBoundingClientRect();
  const l = list.getBoundingClientRect();
  if (e.top < l.top) {
    list.scrollBy({ top: e.top - l.top - 4, behavior: "smooth" });
  } else if (e.bottom > l.bottom) {
    list.scrollBy({ top: e.bottom - l.bottom + 4, behavior: "smooth" });
  }
};

watch(isCurrent, (now) => {
  if (now) nextTick(scrollToSelf);
});
</script>