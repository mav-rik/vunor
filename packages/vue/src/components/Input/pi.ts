import { useProvideInject } from '@vunor/vue/utils'
import { computed, onUnmounted, ref } from 'vue'

import type { Ref } from 'vue'

export const useInputPi = () =>
  useProvideInject('__vunor_input_PI', () => {
    const focused = computed(() => !!inputs.value.some(a => a.value))
    const inputs = ref<Array<Ref<boolean>>>([])
    return {
      _provide: () => ({ focused }),
      _inject: (a: Ref<boolean>) => {
        inputs.value.push(a)
        onUnmounted(() => {
          inputs.value = inputs.value.filter(i => i !== a)
        })
      },
    }
  })
