# Dialog: manual screen reader test

Status: not run. Screen readers: NVDA and JAWS (Windows), VoiceOver (macOS, iOS), TalkBack (Android).
Start: `npm run build`, `npm run serve`, open http://localhost:8080/docs/examples/dialog.html.

| Step | Do | Expected | NVDA | JAWS | VoiceOver | TalkBack |
|---|---|---|---|---|---|---|
| 1 | Activate "Cancel order" | Dialog name "Cancel order 2041?"; focus on "Keep order" | | | | |
| 2 | Read with the virtual cursor | Page behind the dialog is not reachable | | | | |
| 3 | Press Escape or the back gesture | Dialog closes; focus returns to the opener | | | | |

## Drawer (drawer.html), not yet run with a screen reader

1. Activate "Filter orders". Expect the dialog name "Filter orders" and focus on the first checkbox.
2. Move past the last button. Expect focus to stay inside the drawer.
3. Press Escape. Expect focus back on "Filter orders".
4. At 400% zoom expect the whole drawer to be reachable by scrolling inside it.
