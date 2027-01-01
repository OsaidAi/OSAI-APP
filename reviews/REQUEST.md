# Review request: version 3.2 (branch `review/phase1`)

## What changed
1. **Amounts** (`app/core.js`, `pickAmount`): the app took the first number as the amount. Now a number next to a currency or «ب» wins, counts («3 كتب») are skipped, «2 الف» is 2000, «كل واحد ب 50» is multiplied, and if it is still unclear the app asks.
2. **Times** (`app/core.js` `parseCommand`, `app/plus.js` `P.settle`): ranges «من 3 إلى 5 العصر», halves «3 ونص العصر»; a range on an appointment with no morning/evening hint is asked.
3. **Monthly and yearly repeats** (`addMonths`, `anchorDay`, `payBill`, `P.occurs`, `P.finish`): day 29–31 no longer drifts after February.
4. Smaller: «كل واحد» no longer splits a sentence in two; «صرفت ... يوم الخميس» means last Thursday.

## Please attack these
- Sentences with two or more numbers where the wrong one could be saved **without asking**. That is the worst outcome.
- «من ... إلى ...» phrases that are not times but are read as times.
- Editing, undoing or syncing a monthly item around the 29th–31st.

Tests for this round: `tests/fixes.test.js`, `tests/ui/fixes.js`.

Known and not in this round: commands such as «رتب لي يومي» are saved as tasks; the app does not learn from corrections; casual speech is often not understood.
