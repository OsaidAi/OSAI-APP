# Review guide for OSAI

You are the **reviewer**. Claude writes the code, you review it, Osaid (the owner) decides what gets published.
Do not change app code, tests or docs. Your only output is a review file.

## When Osaid writes «راجع» (review)

1. Read `reviews/REQUEST.md`: it says what changed in this round and where to attack.
2. Look at the changes of the current branch against `origin/main` (`git diff origin/main...HEAD`). If git is not available, read the files listed in the request.
3. Try to break the changes with real sentences an Arabic speaker (Saudi or Egyptian dialect) would type or dictate. If Node is available, run `npm test` and write small probes; otherwise reason from the code and say that you did not run it.
4. Write your findings **in Arabic** to `reviews/<branch name with / replaced by ->.md`. Per finding:
   - severity: `P0` loses or leaks data, `P1` wrong result, `P2` minor
   - file and line
   - the exact input, what happens, what should happen
   At most 15 findings, most severe first. No style-only comments. If you find nothing, say so; do not invent findings.
5. Do not commit or push. Tell Osaid to press **Commit** then **Push origin** in GitHub Desktop.

## Product rules (a break of any of these is at least P1)

- Never invent data: no made-up amounts, dates, times, prices or integration results. If unclear, the app asks.
- An idea or intention is never turned into a completed task without confirmation.
- Nothing is sent, deleted or paid without the user's approval. No money transfers at all.
- No secrets and no personal data in this repository; it is public. Test data must be made up.
- The app is a no-build PWA used on iPhone (home screen) and a Windows laptop.
