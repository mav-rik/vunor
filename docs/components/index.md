---
description: All Vue components of Vunor by purpose, how to import them, and how to colour and restyle them.
---

# Components

`@vunor/vue` has components for forms, actions, feedback and layout. Their behaviour comes from [Reka UI](https://reka-ui.com), their look from the theme. Set them up with [Quick Start with Vue](/guide/quick-start-vue) or [Nuxt](/guide/nuxt).

| Forms                                      |                                                  |
| ------------------------------------------ | ------------------------------------------------ |
| [Input](/components/forms#input)           | Text field or textarea                           |
| [Select](/components/forms#select)         | Choose from a list                               |
| [Combobox](/components/forms#combobox)     | Choose from a list with a search, one or several |
| [Checkbox](/components/forms#checkbox)     | On, off or in between                            |
| [RadioGroup](/components/forms#radiogroup) | Choose one of a few                              |
| [Slider](/components/forms#slider)         | Choose a number or a range                       |
| [DatePicker](/components/forms#datepicker) | Date field with a calendar                       |
| [Calendar](/components/forms#calendar)     | The calendar alone                               |
| [Label](/components/forms#label)           | Label text                                       |

| Actions                                      |                                             |
| -------------------------------------------- | ------------------------------------------- |
| [Button](/components/actions#button)         | Button or link, with icon and loading state |
| [Menu](/components/actions#menu)             | List of entries with a search               |
| [Popover](/components/actions#popover)       | A panel next to a button                    |
| [Tabs](/components/actions#tabs)             | Switch between parts                        |
| [Pagination](/components/actions#pagination) | Switch between pages                        |

| Feedback                                                                  |                                    |
| ------------------------------------------------------------------------- | ---------------------------------- |
| [Dialog](/components/feedback#dialog)                                     | A question or a form over the page |
| [AppToasts](/components/feedback#apptoasts)                               | Short messages in the corner       |
| [ProgressBar and spinners](/components/feedback#progressbar-and-spinners) | Something is loading               |

| Layout and helpers                                        |                                  |
| --------------------------------------------------------- | -------------------------------- |
| [AppLayout](/components/layout#applayout)                 | Header, side panels and content  |
| [Card](/components/layout#card)                           | Card, card heading, card section |
| [Icon](/components/layout#icon)                           | An icon                          |
| [OverflowContainer](/components/layout#overflowcontainer) | A row that shows what fits       |
| [DelayedSwitch](/components/layout#delayedswitch)         | Turns something on or off later  |

## Import

With the resolver or the Nuxt module you write `<VuButton>` in a template and nothing else. Without them:

```ts
import VuButton from '@vunor/vue/Button'
```

Each component has its own path. The root `@vunor/vue` contains only functions, such as `useAppToasts`.

Write the tag as `<VuButton>`, not `<vu-button>`: UnoCSS finds the styles by the first form or by the import.

## Colour and look

A component takes its colour from the scope around it, or from a class on itself:

```html
<VuButton class="scope-error c8-filled" label="Delete" />
```

To change a component everywhere, add classes to its named style: [Change and Merge Shortcuts](/guide/custom-styles).

## Classes on a component

`class`, `style` and other attributes land on the outer element. Dialog is different: there they land on the panel. For Popover, they land on its button.

## Parts for your own components

`ButtonBase`, `InputBase`, `SelectBase`, `DatePickerBase`, `DatePickerInner` and `DatePickerPopup` are the inner parts. Import them from their path to build a variant.
