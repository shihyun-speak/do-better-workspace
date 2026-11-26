# 18 FTE Onboarding Automation (Bloop)

APAC (KR / JP / TW) **employee** on/offboarding automation. Separate from contractor work (`../../contractor-ops/`).

## Where things live

| What | Where |
|---|---|
| Code | `~/Documents/GitHub/peopleops-automations/skills/onboarding-calendar/` + `skills/bloop-actions/` |
| Progress log (source of truth) | `skills/onboarding-calendar/progress.md` in that repo |
| Daily run | `.github/workflows/onboarding-daily.yml`, weekdays 08:00 KST, started by Vercel Cron (backup 10:00) |
| Mark complete button | Vercel project `bloop-actions` (https://bloop-actions.vercel.app/api/slack-actions) |
| Send log | Google Sheet "FTE Onboarding Automation Log (Bloop)" `1gdI5sPU2W1ZW6mWCaYGvc6ftOqsybmNlvuc7CuVbLTQ` |
| Plan + decisions | Notion "On/Offboarding Workflows" `40d792ec2f108088b11ffa5803959286` |
| Tracker | go/ee-onboarding (Internal DB) |
| Offboarding tracker | go/ee-offboarding, inline DB 'Employees to offboard' (data source `4277e3c4-23ec-4503-bb38-df690c95b565`). **Read only** for Bloop and Claude |
| APAC POps calendar | Private (Shihyun owner, Sunjae writer): check-in prep / check-in days / last days |
| Rulebook | Notion 'Bloop Rulebook' `415792ec2f108117a4ccce5a3a6914c5` (under the plan page) |
| Slack bot | Bloop (token `BLOOP_SLACK_BOT_TOKEN` in workspace `.env`) |

## What Bloop does

- **Due-date alerts:** when a checklist section comes due, each owner gets their unticked items (Jones IT in #employee-onboarding, others by DM). `[B2B]` items only for B2B hires.
- **Crossed out = skipped (11/23):** fully strikethrough to-dos (and their sub-items) are never sent, drafted or put on the calendar. Ticked = done, crossed out = not needed.
- **Late-added hires (11/23):** anything due before the row was created goes out on the first working day after it was added; 'after offer' items that would land on or after the day before start go out that same day. One message per person when several sections go out the same morning.
- **Weekly on/offboarding tidy-up (Mondays):** 'Hi @X! If they're already done, a quick tick is all they need. Thank you!', then 🆕 Onboarding (overdue items, Shihyun + Sunjae) and 📴 Offboarding (open APAC leaver items as You / Sunjae / Jones IT, last days in the next 14 days; Shihyun only for now, Sunjae later; HRIS items = Sunjae).
- **Day 1 calendar:** created when its checklist step comes due, then a review DM to Shihyun.
- **Day 1 marker by default (11/23, PR #25):** every APAC hire, interns too, gets the all-day 'Day 1: Name (Role)' event, no invite emails; if the Day 1 calendar item is crossed out or ticked, only the marker is made. Intern = Employment Type 'Intern' or 'intern' in the role; every other type is handled like FTE.
- **Welcome + First Day mail drafts:** in Shihyun's Gmail when due (never sent by Bloop).
- **Daily catch-up (Tue-Fri):** open items past due, to Shihyun.
- **Check-ins (APAC POps calendar):** `🔜 D+N prep: Name` (Lavender) on D+25/55/85 + Slack DM to Sunjae; `🆕 D+N check-in: Name` (Grape) on D+30/60/90.
- **Offboarding audit (weekdays, since 11/17):** `📴 Last day: Name` (Graphite) events mirror the offboarding tracker's APAC rows: added / moved / removed as the tracker changes. DM to Shihyun only on change.
- **APAC POps calendar rules:** every event private, guests pre-accepted (no RSVP / reply emails), never invite emails; Shihyun's invite copies get the same color.
- **Monday HiBob leaver check:** built (PR #20), waiting on the HiBob API service user.

## Files here

- `onboarding-checklist-backups-2026-11-05/`: Jerry, Dogyun, Dayeon checklists before the 11/5 KR template swap

## Slack app description (final, 11/17)

Set in api.slack.com/apps > Bloop > Basic Information > Display Information. Visible to everyone in the workspace, so keep it brief: no channel names, no internal details.

**Short description:**
```
Keeps APAC onboarding and offboarding on track for People Ops 🫧
```

**Long description:**
```
Bloop helps People Ops run APAC onboarding and offboarding. It nudges owners when a checklist step is due, gets new hire emails and Day 1 calendars ready for review, and does a quick weekly tidy-up so nothing slips. It never sends emails on its own.

Questions? Ask Shihyun Lee.
```

Longer internal intro (for a People Ops post, not the app profile) was DMed to Shihyun by Bloop on 11/17.

## Progress 2026-11-26

**Shipped (PR #28 merged, f05d0bb):** Hosung's '📴 Last day' event showed blue on Shihyun's calendar. The POps event was Graphite, but her invite copy's color patch failed right after insert on 11/25 and was never retried.
- Daily offboarding audit now re-checks her copy of every upcoming Last day event and fills the POps color only if her copy has none (hand-picked colors kept).
- gws errors now log the real message, not just 'Using keyring backend'.
- Checked: all 22 POps events vs her copies, only Hosung's was off. Manual run 45739937851 recolored it; verified colorId 8.

## Progress 2026-11-25

**Bloop roadmap cleanup** (Notion DB `414792ec-2f10-813e-b099-eb9c7ff26bc1`, snack token): 58 to 47 rows.
- Trashed (restorable 30 days): one-off tasks (Merge PR #6, Check the first scheduled run, Test drafts + test calendar deleted, Check first run of the late-hire fix) and duplicates folded into feature rows (Monday tidy-up, Welcome Session 45 min, POps pre-accepted, Daily run on GitHub, 3 template rows).
- Merged rows: 'KR / JP / TW email templates', 'Monday on/offboarding tidy-up', 'APAC POps calendar: private, emoji titles', 'Day 1 calendar set' (current times), 'Reliable morning start (Vercel Cron)'.
- Filled empty Owners; trimmed notes. Rule: feature-level rows only, no individuals, no one-off tasks.

**Also 11/24-25:** 11/24 run verified for the late-added hire (1 DM Sunjae, 1 DM Shihyun, 1 Jones IT message + Day 1 marker). PR #27 merged: new APAC POps events pre-accepted for Shihyun only. New hire buddy plan page drafted (`423792ec-2f10-8179-9fc4-d8227361c1d1`); roadmap row 'New hire: onboarding material' = This week.

**Next:** Still 'This week' and maybe done: Bloop Slack app description, Bloop intro post for Jones IT, delete the 7 [TEST] sample drafts in Gmail (couldn't check Gmail on 11/25). Mark Shipped once confirmed. Buddy drip: build `buddy_drip()` once Shihyun fills the links library.

## Progress 2026-11-23

**Shipped (PR #23 merged, 7dfaaef):** Kotono Moriyama (JP intern) was added 11/23, 3 working days before her 11/26 start; Bloop would have skipped Upon Hiring + tools (dates before she was added) and sent the after-offer items, Day 1 calendar and Welcome draft on 11/30, after Day 1.
- Late-added hires: dates before the row was created move to the first working day after; after-offer items that would land on or after the day before start go out that same day.
- Crossed-out (strikethrough) to-dos and their sub-items are skipped everywhere.
- One Slack message per person when several sections go out the same morning (one Mark complete; falls back to per-section past Slack's 2000-char button cap).
- Tested: old vs new dry run for all hires 11/24 to 12/1 (only Kotono changes); `--send --test` to Shihyun's DM.
- Docs: Notion Bloop Rulebook (sections 3, 5, 6, 8), Bloop roadmap rows, repo SKILL.md + progress.md (docs PR).

**Also 11/23:** PR #25 (Day 1 marker by default) merged; TEMP / PTE stay handled like FTE (Shihyun)

**Next:** check the 11/24 08:00 KST run: Kotono gets 3 messages (Sunjae DM, Shihyun DM, Jones IT in #employee-onboarding). Kotono's Day 1 calendar item is crossed out, so she gets only the all-day Day 1 marker.

## Progress 2026-11-17

**Shipped (PRs #20, #21, #22 merged):**
- Offboarding phase 1: Snack Claude connected to go/ee-offboarding (READ ONLY). Weekday audit keeps `📴 Last day: Name` events on the APAC POps calendar in sync with the tracker.
- Weekly on/offboarding tidy-up (Mondays from 11/23): offboarding part Shihyun only, HRIS items = Sunjae.
- APAC POps calendar: every event private, guests pre-accepted (no RSVP / reply emails), `🔜` prep / `🆕` check-in / `📴` last day, Shihyun's invite copies same color.
- Check-in day events (D+30/60/90). Chan Hwangbo's D+90 events kept after his 11/30 last day (Shihyun).
- Docs: Notion Bloop Rulebook (new section 7 Offboarding), project page status table, both roadmaps (Bloop roadmap + AI Acceleration tracker), repo progress.md start-here.

**Next:**
1. 11/18 08:00 KST run: check the offboarding audit could read the tracker (else `NOTION_TOKEN` secret needs the Snack Claude token).
2. Shihyun: paste the Slack app description (section above).
3. Mon 11/23: first real on/offboarding tidy-up; check it.
4. Later: Sunjae's offboarding part, IT access removal reminder. Waiting: HiBob API service user.
5. Stale 'This week' rows on the Bloop roadmap: Dayeon First Day email, delete sample drafts (confirm with Shihyun).
