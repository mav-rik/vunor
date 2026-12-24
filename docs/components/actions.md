---
description: Buttons, menus, popovers, tabs and pagination, live and with all their props.
outline: 2
---

# Actions

What the user clicks. The looks (`c8-filled` and so on) are explained in [Buttons](/guide/buttons).

## Button

The button brings shape, icon and loading state. The look and the colour are classes.

@example components/Button

`to` makes it a link, through Vue Router if your app has it. A route name works, too: `:to="{ name: 'profile' }"`.

@props Button

## Menu

A list of entries with a search, in groups. The list is always open, so put it into a side panel or, as here, into a popover.

@example components/Menu

The search takes the focus when the menu appears. For a short menu without a search, use buttons with the classes `btn menu-item`.

@props Menu

@props MenuItem

## Popover

A panel that opens next to a button. The slot `content` is the panel, and `popup-card` gives it a ground.

@example components/Popover

The default slot replaces the button. Both slots get `isOpen`, `open` and `close`.

@props Popover

## Tabs

The content of a tab is a slot with the name of its `value`.

@example components/Tabs

`no-content` shows the tabs alone, for example when each is a page.

@props Tabs

## Pagination

`total` is the number of entries, and the component works out the pages.

@example components/Pagination

@props Pagination

## Next steps

- [Feedback](/components/feedback)
- [Buttons](/guide/buttons)
