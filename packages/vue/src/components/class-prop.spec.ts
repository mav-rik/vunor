import { describe, expect, it, vi } from 'vitest'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'

import VuButton from './Button/Button.vue'
import VuCombobox from './Combobox/Combobox.vue'
import VuPopover from './Popover/Popover.vue'
import VuRadioGroup from './RadioGroup/RadioGroup.vue'
import VuSelect from './Select/Select.vue'
import VuSlider from './Slider/Slider.vue'
import { mergeCssClasses } from './utils/merge-class'

import type { TSelectBaseProps, TSelectItem } from './Select/types'
import type { TVueCssClass } from './utils/merge-class'
import type { Component } from 'vue'

// `:class="['a', isOpen && 'b', { c: isOpen }]"` is everyday Vue: a component that declares
// `class` as a prop must take it, too.
const LIST: TVueCssClass = ['one two', false, { three: true, four: false }]

describe('the class prop', () => {
  it('has a type that takes a list', () => {
    const button: InstanceType<typeof VuButton>['$props']['class'] = LIST
    const slider: InstanceType<typeof VuSlider>['$props']['class'] = LIST
    const select: TSelectBaseProps<TSelectItem>['class'] = LIST
    expect([button, select, slider]).toEqual([LIST, LIST, LIST])
  })

  it.each<[string, Component, object]>([
    ['VuButton', VuButton, { label: 'Save' }],
    ['VuSlider', VuSlider, { label: 'Size' }],
    ['VuRadioGroup', VuRadioGroup, { items: ['a'] }],
    ['VuPopover', VuPopover, { label: 'More' }],
    ['VuSelect', VuSelect, { items: ['a'] }],
    ['VuCombobox', VuCombobox, { items: ['a'] }],
  ])('%s takes a list without a warning', async (_, component, props) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const html = await renderToString(
      createSSRApp({ render: () => h(component as never, { ...props, class: LIST } as never) })
    )
    const messages = warn.mock.calls.map(call => String(call[0]))
    warn.mockRestore()
    expect(messages.filter(message => message.includes('Invalid prop'))).toEqual([])
    expect(html).toMatch(/one two three/)
    expect(html).not.toMatch(/four/)
  })
})

describe('mergeCssClasses', () => {
  it('reads lists with conditions and objects in them', () => {
    expect(
      mergeCssClasses('a', ['b', false, undefined, { c: true, d: false }], { e: true })
    ).toEqual({
      a: true,
      b: true,
      c: true,
      d: false,
      e: true,
    })
  })
})
