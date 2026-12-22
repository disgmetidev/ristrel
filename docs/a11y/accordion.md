# Accordion: manual screen reader test

Status: not run. Screen readers: NVDA and JAWS (Windows), VoiceOver (macOS, iOS), TalkBack (Android).
Start: `npm run build`, `npm run serve`, open http://localhost:8080/docs/examples/accordion.html.

| Step | Do | Expected | NVDA | JAWS | VoiceOver | TalkBack |
|---|---|---|---|---|---|---|
| 1 | Reach each summary | Name and expanded or collapsed state | | | | |
| 2 | Activate a closed section | It expands and the previously open one collapses | | | | |
| 3 | Navigate by headings | Section titles are not headings: confirm this is acceptable | | | | |
