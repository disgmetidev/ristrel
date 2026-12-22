# Button: manual screen reader test

Status: not run. Screen readers: NVDA and JAWS (Windows), VoiceOver (macOS, iOS), TalkBack (Android).
Start: `npm run build`, `npm run serve`, open http://localhost:8080/docs/examples/button.html.

| Step | Do | Expected | NVDA | JAWS | VoiceOver | TalkBack |
|---|---|---|---|---|---|---|
| 1 | Tab through every button | Name and role "button"; the link example is a link | | | | |
| 2 | Reach "Pressed" | Announced as toggle button, pressed | | | | |
| 3 | Reach "Disabled" with the virtual cursor | Announced as unavailable | | | | |
