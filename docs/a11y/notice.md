# Notice: manual screen reader test

Status: not run. Screen readers: NVDA and JAWS (Windows), VoiceOver (macOS, iOS), TalkBack (Android).
Start: `npm run build`, `npm run serve`, open http://localhost:8080/docs/examples/notice.html.

| Step | Do | Expected | NVDA | JAWS | VoiceOver | TalkBack |
|---|---|---|---|---|---|---|
| 1 | Load the page and read it | Both messages are read in order | | | | |
| 2 | Insert a status message with the console | Announced without moving focus | | | | |
| 3 | Insert an alert message with the console | Announced at once | | | | |
