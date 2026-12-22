# Form: manual screen reader test

Status: not run. Screen readers: NVDA and JAWS (Windows), VoiceOver (macOS, iOS), TalkBack (Android).
Start: `npm run build`, `npm run serve`, open http://localhost:8080/docs/examples/form.html.

| Step | Do | Expected | NVDA | JAWS | VoiceOver | TalkBack |
|---|---|---|---|---|---|---|
| 1 | Tab to each control | Label, type and required state | | | | |
| 2 | Reach the email field | Help text is read | | | | |
| 3 | Activate "Save delivery" empty | Focus goes to Name; invalid and the message are read | | | | |
| 4 | Tab to the email field | Invalid, help and error are read | | | | |
| 5 | Type a valid address | No longer announced as invalid | | | | |
| 6 | Reach the checkbox | Group name "Confirmation" and checkbox label | | | | |

## Selection lists (select.html), not yet run with a screen reader

1. Tab to "Timber". Expect its label, the selected value and the role.
2. Tab to "Yards that may deliver". Expect the label, the help text and that several can be chosen.
3. Tab into "Cuts". Expect the group name before each checkbox.
