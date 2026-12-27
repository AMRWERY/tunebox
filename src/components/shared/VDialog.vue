<template>
  <dialog
    ref="dialog"
    class="v-dialog m-auto w-[calc(100%-1.5rem)] max-w-sm rounded-3xl bg-white p-0 text-slate-800 shadow-2xl ring-1 ring-black/10 dark:bg-gray-900 dark:text-slate-100 dark:ring-white/10"
    :aria-labelledby="titleId"
    @cancel.prevent="open = false"
    @close="open = false"
    @click.self="open = false"
  >
    <form class="space-y-4 p-5" @submit.prevent="emit('submit')">
      <h3 :id="titleId" class="text-lg font-semibold">{{ title }}</h3>

      <slot />

      <div class="flex justify-end gap-2 pt-1">
        <VButton size="pill" @click="open = false">Cancel</VButton>
        <VButton
          type="submit"
          variant="primary"
          size="pill"
          :disabled="confirmDisabled"
        >
          {{ confirmLabel }}
        </VButton>
      </div>
    </form>
  </dialog>
</template>

<script lang="ts" setup>
import gsap from "gsap";
import { DURATION, EASE, prefersReducedMotion } from "@/lib/motion";

defineProps<{
  title: string;
  confirmLabel: string;
  confirmDisabled?: boolean;
}>();

const emit = defineEmits<{ submit: [] }>();
const open = defineModel<boolean>("open", { default: false });

const titleId = `dialog-title-${useId()}`;
const dialog = useTemplateRef<HTMLDialogElement>("dialog");

watch(
  open,
  (isOpen) => {
    const el = dialog.value;
    if (!el) return;
    gsap.killTweensOf(el);
    if (isOpen && !el.open) {
      el.showModal();
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        el,
        { opacity: 0, y: 12, scale: 0.97, "--backdrop-o": 0 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          "--backdrop-o": 1,
          duration: DURATION.panel,
          ease: EASE.out,
          clearProps: "opacity,transform,--backdrop-o",
        },
      );
    } else if (!isOpen && el.open) {
      if (prefersReducedMotion()) return el.close();
      gsap.to(el, {
        opacity: 0,
        y: 8,
        scale: 0.98,
        "--backdrop-o": 0,
        duration: DURATION.standard,
        ease: EASE.in,
        onComplete: () => {
          el.close();
          gsap.set(el, { clearProps: "opacity,transform,--backdrop-o" });
        },
      });
    }
  },
  { flush: "post" },
);
</script>
