export interface PropMeta {
  name: string
  type: string
  required: boolean
  default?: string
  description?: string
}

/** What Select, Combobox and DatePicker take over from Input. */
const FIELD = new Set(
  (
    'label stackLabel design placeholder hint error loading disabled readonly required iconBefore ' +
    'iconAfter iconPrepend iconAppend groupTemplate groupItem type rows autoGrow maxlength ' +
    'autocomplete noUnderline active onClick onBlur onFocus onBeforeClick onAfterClick ' +
    'onPrependClick onAppendClick'
  ).split(' ')
)
const FIELDS = new Set(['Select', 'Combobox', 'DatePicker'])

export const isField = (component: string) => FIELDS.has(component)

/** The props to list for a component: those of all fields are listed once, for Input. */
export const listed = (component: string, props: PropMeta[]) =>
  isField(component) ? props.filter(prop => !FIELD.has(prop.name)) : props

/** What a prop does, where the source has no comment. `Component.prop` goes before `prop`. */
const TEXTS: Record<string, string> = {
  // Fields
  'label': 'The label of the field.',
  'stackLabel': 'Puts the label above the field instead of inside it.',
  'design': 'The look: a line below, a box, or a pill.',
  'placeholder': 'Text that shows while the field is empty.',
  'hint': 'Text below the field.',
  'error': 'Turns the field red. A string also shows as the message below it.',
  'loading': 'Shows a spinner.',
  'disabled': 'Turns the component off.',
  'readonly': 'Shows the value and does not let it change.',
  'required': 'Marks the field as required.',
  'iconBefore': 'Icon outside the box, before it.',
  'iconAfter': 'Icon outside the box, after it.',
  'iconPrepend': 'Icon inside the box, at the start.',
  'iconAppend': 'Icon inside the box, at the end.',
  'groupTemplate': 'CSS grid columns for a field that holds several inputs.',
  'groupItem': 'Set it on an input that stands inside another field.',
  'type': 'The type of the input, or `textarea`.',
  'rows': 'Rows of a textarea.',
  'autoGrow': 'A textarea grows with its text.',
  'maxlength': 'The most characters allowed. A counter shows below the field.',
  'autocomplete': 'The `autocomplete` attribute of the input.',
  'noUnderline': 'Hides the coloured line of the focused field.',
  'active': 'Shows the field as focused.',
  'modelValue': 'The value, for `v-model`.',
  // Lists and popups
  'items': 'The entries: strings, or objects with a `value` and a `label`.',
  'disabledValues': 'Values that cannot be chosen.',
  'defaultValue': 'The first value when there is no `v-model`.',
  'defaultOpen': 'Open at the start, when there is no `v-model:open`.',
  'open': 'Open or closed, for `v-model:open`.',
  'multiple': 'Lets the user choose several values. The model is an array.',
  'by': 'Compares values by this field or with this function.',
  'dir': 'Reading direction.',
  'name': 'The name of the field in a form.',
  'popupClass': 'Class of the popup.',
  'popupRound': 'Larger rounding for the popup.',
  'popupRounded': 'Larger rounding for the popup.',
  'popupPosition': 'Places the popup over the chosen entry or next to the field.',
  'valueClass': 'Class of the shown value.',
  'iconClass': 'Class of the arrow icon.',
  'side': 'The side of the field where the popup opens.',
  'sideOffset': 'Gap between the field and the popup, in pixels.',
  'align': 'How the popup lines up with the field.',
  'sticky': 'How the popup stays in view while the page scrolls.',
  'updatePositionStrategy': 'When the place of the popup is computed again.',
  'orientation': 'Horizontal or vertical.',
  'verticalMiddle': 'Centers the control next to a label of several lines.',
  'reverse': 'Puts the label before the control.',
  'icon': 'Icon class.',
  'class': 'Class of the component.',
  'as': 'The HTML element to render.',
  'asChild': 'Renders the child element instead of one of its own.',
  'level': 'The heading size that the padding follows.',
  'onClick': 'Called when the field is clicked.',
  'onBlur': 'Called when the field loses focus.',
  'onFocus': 'Called when the field gets focus.',
  'onBeforeClick': 'Called when the icon before the box is clicked.',
  'onAfterClick': 'Called when the icon after the box is clicked.',
  'onPrependClick': 'Called when the icon at the start is clicked.',
  'onAppendClick': 'Called when the icon at the end is clicked.',

  'Combobox.searchTerm': 'The typed text, for `v-model:search-term`.',
  'Combobox.checkboxItems': 'Shows a checkbox on each entry, with `multiple`.',
  'Combobox.dropdownIcon': 'Icon of the arrow.',
  'Combobox.bodyLock': 'The page does not scroll while the popup is open.',
  'Combobox.resetSearchTermOnBlur': 'Clears the typed text when the field loses focus.',
  'Combobox.resetSearchTermOnSelect': 'Clears the typed text after a choice.',
  'Combobox.resetModelValueOnClear': 'Clears the value when the typed text is cleared.',
  'Combobox.openOnFocus': 'Opens the popup when the field gets focus.',
  'Combobox.openOnClick': 'Opens the popup when the input is clicked.',
  'Combobox.ignoreFilter': 'Shows all entries: for a search on the server.',
  'Combobox.highlightOnHover': 'Marks the entry under the mouse.',
  'DatePicker.openOnClick': 'Opens the calendar when the field is clicked.',
  'Checkbox.id': 'The id of the control, for a label elsewhere.',
  'Checkbox.label': 'Text next to the box.',
  'RadioGroup.label': 'The name of the group. It is only read out unless `label-visible` is set.',
  'RadioGroup.labelVisible': 'Shows the label above the group.',
  'RadioGroup.row': 'Puts the entries in a row.',
  'Slider.label': 'Text above the slider.',
  'Slider.displayValue': 'Shows the value next to the label.',
  'Slider.thumbs': 'Number of handles.',
  'Slider.labels': 'Names of the handles for a screen reader.',
  'Slider.hideRange': 'Hides the coloured part of the track.',
  'Slider.rootClass': 'Class of the slider without the label.',
  'Slider.trackClass': 'Class of the track, instead of `slider-track`.',
  'Slider.rangeClass': 'Class of the coloured part, instead of `slider-range`.',
  'Slider.sliderClass':
    'Class of the handles, instead of `slider-thumb`. An array has one for each.',

  'Button.label': 'The text.',
  'Button.iconSide': 'The side of the icon.',
  'Button.loading': 'Shows a spinner in place of the text.',
  'Button.active': 'Shows the button as pressed down.',
  'Button.pressed': 'For a button that switches something on and off.',
  'Button.selected': 'Shows the button as the chosen one of several.',
  'Button.to': 'Makes it a link: a path or a route of Vue Router.',
  'Button.asLink': 'Renders an `<a>` element.',
  'MenuItem.label': 'The text.',
  'MenuItem.selected': 'Shows the entry as the chosen one.',
  'MenuItem.ariaSelected': 'The `aria-selected` attribute.',
  'Menu.emptyText': 'Text when the search finds nothing.',
  'Pagination.total': 'The number of entries, not of pages.',
  'Pagination.itemsPerPage': 'Entries on a page, 10 by default.',
  'Pagination.defaultPage': 'The first page when there is no `v-model`.',
  'Pagination.showEdges': 'Always shows the first and the last page.',
  'Pagination.showArrows': 'Shows buttons for the previous and the next page.',
  'Pagination.siblingCount': 'Pages shown on each side of the current one.',
  'Tabs.tabs':
    'The tabs: `value`, `label` and `icon`. The content of each is a slot named after its value.',
  'Tabs.indicator': 'Shows a line below the active tab.',
  'Tabs.noContent': 'Shows the tabs only.',
  'Tabs.tabGrow': 'The tabs share the whole width.',
  'Tabs.tabClass': 'Class of each tab.',
  'Tabs.tabsListClass': 'Class of the row of tabs.',
  'Tabs.activationMode': 'Whether an arrow key also opens the tab, or only moves to it.',

  'Card.noPadding': 'Takes the padding away.',
  'Card.dense': 'Less padding.',
  'Card.rounded': 'Rounds the corners by as much as the padding.',
  'CardHeader.level': 'The heading size, when it differs from the card.',
  'AppLayout.maxW': 'The largest width of the content.',
  'AppLayout.header': 'Shows the header.',
  'AppLayout.footer': 'Reserves the height of a footer. There is no slot for it.',
  'AppLayout.left': 'Gives the left panel its width.',
  'AppLayout.right': 'Gives the right panel its width.',
  'AppLayout.headerH': 'Height of the header.',
  'AppLayout.footerH': 'Height of the footer.',
  'AppLayout.leftW': 'Width of the left panel.',
  'AppLayout.rightW': 'Width of the right panel.',
  'AppLayout.headerClass': 'Class of the header.',
  'AppLayout.footerClass': 'Class of the footer.',
  'AppLayout.leftClass': 'Class of the left panel.',
  'AppLayout.rightClass': 'Class of the right panel.',
  'AppLayout.mainClass': 'Class of the content.',
  'AppLayout.scrollTopOnChangeView': 'Scrolls to the top when the content changes.',

  'Dialog.modal': 'Shows a backdrop behind the dialog.',
  'Dialog.title': 'The title.',
  'Dialog.level': 'The heading size of the title. The padding follows it.',
  'Dialog.rounded': 'Rounded corners.',
  'Dialog.closeButton': 'Shows a button with an X in the header.',
  'Dialog.footerButtons':
    'Buttons below the content: a text, or an object with `label`, `icon`, `class` and `closeDialog`.',
  'Dialog.focusFirstSelector': 'CSS selector of the element that gets the focus first.',
  'Dialog.overlayClass': 'Class of the backdrop.',
  'Dialog.contentClass': 'Class of the content.',
  'Dialog.disableOutsidePointerEvents': 'Blocks clicks outside the dialog.',
  'Dialog.onEscapeKeyDown': 'Called on Escape. `event.preventDefault()` keeps the dialog open.',
  'Dialog.onPointerDownOutside': 'Called on a click outside.',
  'Dialog.onFocusOutside': 'Called when the focus leaves.',
  'Dialog.onInteractOutside': 'Called on a click or a focus outside.',
  'Dialog.onOpenAutoFocus': 'Called before the dialog takes the focus.',
  'Dialog.onCloseAutoFocus': 'Called before the focus goes back.',
  'Popover.label': 'Text of the button that opens it.',
  'Popover.asLink': 'Renders the button as a link.',
  'ProgressBar.loading': 'Shows a moving shine until the bar is full.',
  'AppToasts.hotkey': 'Keys that move the focus to the messages.',
  'InnerLoading.size': 'Size of the spinner.',
  'LoadingIndicator.size': 'Size of the spinner.',
  'Icon.name': 'The icon class.',
  'OverflowContainer.items': 'The entries of the row.',
  'OverflowContainer.maxVisible': 'The most entries to show.',
  'DelayedSwitch.value': 'The value to pass on.',
  'DelayedSwitch.delayOn': 'Milliseconds before it turns on.',
  'DelayedSwitch.delayOff': 'Milliseconds before it turns off.',
}

export function describe(component: string, prop: PropMeta): string {
  const text = TEXTS[`${component}.${prop.name}`] ?? TEXTS[prop.name] ?? prop.description
  if (!text) {
    throw new Error(`prop-texts.ts: no text for ${component}.${prop.name}`)
  }
  return text.replaceAll('`', '')
}
