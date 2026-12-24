---
description: Style plain inputs with i8-bare, or build a form with labels, errors and hints from the Vue components.
---

# Forms

For a plain `<input>`, `i8-bare` sets border, ground, focus ring and placeholder:

@example build/Field

Height, padding and rounding are yours to add. `h-fingertip` makes the field as high as a button.

## Colour, error, disabled

@example build/FieldScopes

The focus ring takes the colour of the scope. `data-error="true"` makes the border red. Add a message yourself, and connect it with `aria-describedby`.

## In Vue: fields with a label

`<VuInput>`, `<VuSelect>`, `<VuCombobox>` and `<VuDatePicker>` share one field: a label that moves up, a hint, an error and icons. It has three looks:

@example build/Fields

## A form with an error

@example build/Form

Press the button without a name: the field turns red and shows the message. `error` takes a text, or `true` for the colour alone. Vunor does not check values; use the validation you like and pass its message on.

## Props that all fields share

| Prop                               | What it does                                     |
| ---------------------------------- | ------------------------------------------------ |
| `label`                            | The label. `stack-label` puts it above the field |
| `design`                           | `flat`, `filled` or `round`                      |
| `hint`                             | Text below the field                             |
| `error`                            | Turns the field red, and shows the text          |
| `loading`                          | Shows a spinner in the field                     |
| `icon-prepend`, `icon-append`      | An icon inside the field                         |
| `icon-before`, `icon-after`        | An icon next to the field                        |
| `disabled`, `readonly`, `required` | As in HTML                                       |

## Text in an empty field

Placeholders, and a label that lies where the value will be, are paler than a value, so that an empty field does not look filled in. They stay readable: their contrast is at least 4.5 : 1 on every layer.

## Pitfalls

- Don't put a `<VuSelect>` inside a `<VuInput>`: the select has its own label and field.
- `<VuRadioGroup label="Size">` gives the label to screen readers only. Add `label-visible` to show it.
- The value of `<VuSlider>` is always an array: `ref([40])`.

## Next steps

- [All form components](/components/forms)
- [Buttons](/guide/buttons)
