# Popover: manual screen reader test

Status: not run. Screen readers: NVDA and JAWS (Windows), VoiceOver (macOS, iOS), TalkBack (Android).
Start: `npm run build`, `npm run serve`, open http://localhost:8080/docs/examples/popover.html.

| Step | Do | Expected | NVDA | JAWS | VoiceOver | TalkBack |
|---|---|---|---|---|---|---|
| 1 | Reach "Order actions" | Button, collapsed | | | | |
| 2 | Activate it | Announced as expanded | | | | |
| 3 | Move to the next item | "Duplicate order", button | | | | |
| 4 | Press Escape | Closes; focus returns; collapsed | | | | |
