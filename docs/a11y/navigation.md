# Navigation and breadcrumb: manual screen reader test

Status: not run. Screen readers: NVDA and JAWS (Windows), VoiceOver (macOS, iOS), TalkBack (Android).
Start: `npm run build`, `npm run serve`, open http://localhost:8080/docs/examples/navigation.html.

| Step | Do | Expected | NVDA | JAWS | VoiceOver | TalkBack |
|---|---|---|---|---|---|---|
| 1 | List landmarks | Breadcrumb, Documentation, Pages | | | | |
| 2 | Read the breadcrumb | Three items; no "slash" | | | | |
| 3 | Reach the current link in each list | "current page" is announced | | | | |
