---
description: Text fields, selects, comboboxes, checkboxes, radio buttons, sliders and dates, live and with all their props.
outline: 2
---

# Form Components

Each example is live. How to combine these into a form with errors is in [Forms](/guide/forms).

## Input

A text field with a label that moves up when there is a value. With `type="textarea"` it has several lines.

@example components/Input

In `:maxlength` you see the counter. The slots `prepend` and `append` hold anything, such as a currency.

@props Input

## Select

A list to choose from. The entries are strings, or objects with `value` and `label`. An object of lists makes groups.

@example components/Select

With `multiple` the value is an array. The select has its own label and field, so it does not need a `<VuInput>` around it.

@props Select

## Combobox

A select with a search. With `multiple` it takes several values, and `checkbox-items` shows a box on each.

@example components/Combobox

For a search on your server, bind `v-model:search-term`, load the entries yourself and set `ignore-filter`.

@props Combobox

## Checkbox

The value is `true`, `false` or `'indeterminate'`.

@example components/Checkbox

@props Checkbox

## RadioGroup

One choice out of a few. `label` names the group for screen readers; `label-visible` shows it.

@example components/RadioGroup

The default slot draws an entry in your own way. It gets the entry.

@props RadioGroup

## Slider

The value is always an array, with one number for each handle.

@example components/Slider

@props Slider

## DatePicker

A date field you can type in, with a calendar. The value is a date of the package `@internationalized/date`, which also decides the format by `locale`.

@example components/DatePicker

Install `@internationalized/date` in your app if you create such dates. `date.toString()` gives `2027-06-18`. `min-value` and `max-value` set the limits.

@props DatePicker

## Calendar

The calendar without a field. With `multiple` it takes several days.

@example components/Calendar

@props Calendar

## Label

Text in the style of a label, for a field you build yourself. It has no props.

@example components/Label

## Next steps

- [Forms](/guide/forms)
- [Actions](/components/actions)
