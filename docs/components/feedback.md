---
description: Dialogs, short messages, progress bars and spinners, live and with all their props.
outline: 2
---

# Feedback

What the app says to the user.

## Dialog

A panel over the page. While it is open, the Tab key stays inside, and Escape closes it.

@example components/Dialog

`footer-click` gives the label of the button. There is also an event for each button, `footer-click-delete` here. A button closes the dialog if it has `closeDialog`, or if you pass the plain text `'Cancel'` or `'Close'`.

The dialog opens in `<body>`, so it does not see the scope of the part it is written in. Put a scope on the dialog itself, or on `<body>`.

@props Dialog

## AppToasts

Short messages. Put `<VuAppToasts>` into the app once, and call `create()` from anywhere.

@example components/AppToasts

`create()` takes `title`, `message`, `duration` in milliseconds, `icon`, `class` and `actions`, and returns a function that closes the message. `actions: [{ text, action }]` replaces the button "Dismiss".

@props AppToasts

## ProgressBar and spinners

`<VuProgressBar>` shows how far something is. It has no height of its own: give it one, such as `h-$xs`. `<VuLoadingIndicator>` is a spinner. `<VuInnerLoading>` lays one over the nearest parent with the class `relative`.

@example components/Progress

@props ProgressBar

@props LoadingIndicator

@props InnerLoading

## Next steps

- [Layout](/components/layout)
- [Form Components](/components/forms)
