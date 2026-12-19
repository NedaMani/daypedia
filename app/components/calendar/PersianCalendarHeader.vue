<script setup lang="ts">
import { toFaDigits } from '#shared/utils/format'
import { JALALI_MONTHS } from '#shared/utils/jalali'
import { CalendarNextButton, CalendarPrevButton } from '@/components/ui/calendar/index.ts'

const props = defineProps<{
  jy: number
  jm: number
  title: string
  isCurrentMonth: boolean
}>()

const emit = defineEmits<{
  today: []
  jump: [jy: number, jm: number]
}>()

const years = computed(() => Array.from({ length: 21 }, (_, i) => props.jy - 10 + i))
const monthValue = computed(() => String(props.jm))
const yearValue = computed(() => String(props.jy))

function onMonth(value: unknown) {
  const jm = Number(value)
  if (jm >= 1 && jm <= 12) emit('jump', props.jy, jm)
}

function onYear(value: unknown) {
  const jy = Number(value)
  if (Number.isFinite(jy) && jy > 0) emit('jump', jy, props.jm)
}
</script>

<template>
  <TooltipProvider :delay-duration="300">
    <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap items-center gap-2">
        <!-- Registry navigation: shifts the CalendarRoot placeholder. -->
        <div class="flex items-center gap-1.5">
          <Tooltip>
            <TooltipTrigger as-child>
              <CalendarPrevButton
                aria-label="ماه قبل"
                class="size-9 border-border bg-surface opacity-100 hover:border-teal hover:text-teal-dark"
              >
                <Icon name="lucide:chevron-right" aria-hidden="true" />
              </CalendarPrevButton>
            </TooltipTrigger>
            <TooltipContent>ماه قبل</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger as-child>
              <CalendarNextButton
                aria-label="ماه بعد"
                class="size-9 border-border bg-surface opacity-100 hover:border-teal hover:text-teal-dark"
              >
                <Icon name="lucide:chevron-left" aria-hidden="true" />
              </CalendarNextButton>
            </TooltipTrigger>
            <TooltipContent>ماه بعد</TooltipContent>
          </Tooltip>
        </div>

        <h3 class="sr-only">{{ title }}</h3>
        <div class="flex items-center gap-1.5" role="group" aria-label="انتخاب ماه و سال">
          <Select :model-value="monthValue" @update:model-value="onMonth">
            <SelectTrigger
              size="sm"
              class="w-28 bg-surface font-semibold text-navy sm:w-32"
              aria-label="ماه"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="(name, i) in JALALI_MONTHS" :key="name" :value="String(i + 1)">
                {{ name }}
              </SelectItem>
            </SelectContent>
          </Select>
          <Select :model-value="yearValue" @update:model-value="onYear">
            <SelectTrigger
              size="sm"
              class="tnum w-24 bg-surface font-semibold text-navy"
              aria-label="سال"
            >
              <SelectValue>{{ toFaDigits(yearValue) }}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="year in years" :key="year" :value="String(year)">
                {{ toFaDigits(year) }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Tooltip>
        <TooltipTrigger as-child>
          <Button
            type="button"
            variant="outline"
            size="sm"
            class="gap-1.5 font-semibold text-navy hover:border-teal hover:text-teal-dark disabled:pointer-events-none disabled:opacity-40"
            :disabled="isCurrentMonth"
            @click="emit('today')"
          >
            <Icon name="lucide:locate-fixed" aria-hidden="true" />
            امروز
          </Button>
        </TooltipTrigger>
        <TooltipContent>بازگشت به ماه جاری</TooltipContent>
      </Tooltip>
    </div>
  </TooltipProvider>
</template>
