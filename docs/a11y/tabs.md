# Tabs: manual screen reader test

Status: not run. Screen readers: NVDA and JAWS (Windows), VoiceOver (macOS, iOS), TalkBack (Android).
Start: `npm run build`, `npm run serve`, open http://localhost:8080/docs/examples/tabs.html.

| Step | Do | Expected | NVDA | JAWS | VoiceOver | TalkBack |
|---|---|---|---|---|---|---|
| 1 | Tab to the list | "Order details" tab list, "Delivery" selected, 1 of 3 | | | | |
| 2 | Press Right arrow (virtual mode off) | "Billing" selected | | | | |
| 3 | Press Tab | Focus on the Billing panel, named by its tab | | | | |
| 4 | Read the panel | Its heading is read once after the tab name: confirm it is not confusing | | | | |
| 5 | Swipe through on touch | Each tab can be activated; only its panel is read | | | | |
