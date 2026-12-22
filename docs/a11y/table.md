# Table: manual screen reader test

Status: not run. Screen readers: NVDA and JAWS (Windows), VoiceOver (macOS, iOS), TalkBack (Android).
Start: `npm run build`, `npm run serve`, open http://localhost:8080/docs/examples/table.html.

| Step | Do | Expected | NVDA | JAWS | VoiceOver | TalkBack |
|---|---|---|---|---|---|---|
| 1 | Reach the table | Name "Lines on order 2041", 4 rows, 4 columns | | | | |
| 2 | Move across and down cells | Column and row headings are read | | | | |
| 3 | At 320px wide, Tab to the region | Named region; arrow keys scroll it | | | | |
