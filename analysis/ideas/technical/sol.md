# RUET CSE 23 (SEC A) Wrapped

## My top 15 picks

1. **SEC A MasterChef** (#23). Open with the cookout thank-you. It led the export with 30 reactions.
2. **Routine vFinal_FINAL** (#25). Build suspense through the debate, then reveal "Previous routine is fixed."
3. **@everyone FM** (#02). Three names account for 218 of the 330 literal pings.
4. **The Patch That Shipped** (#30). Aabir put the routine on GitHub. Siam suggested charging the CRs 100 taka per change.
5. **Salami in Assignment Format** (#27). The CR's offer arrives just before someone asks for extra vacation instead.
6. **One More Week, Please** (#29). Start with the midnight request and reveal the next day's announcement.
7. **SEC A Laugh Track** (#09). Count the 😆 taps with a rolling counter. NEON leads with 425.
8. **Student of the Year Chorus** (#49). Seven classmates posted the same congratulations with small variations.
9. **Who Said This?** (#58). Let the section guess the authors of three low-stakes quotes.
10. **The 402-Message Day** (#28). Show the January 20 counter and its two-hour burst, with the argument behind an optional recap.
11. **My SEC A Receipt** (#51). Give each member a private card and let them pick a line to share.
12. **The No. 2 Button** (#18). Show the 156 taps and let the group decide what the button means.
13. **Two-Way Traffic** (#37). Siam and Kaif traded 21 and 15 direct replies.
14. **SEC A After Dark** (#42). The 8–10 p.m. blocks take all three podium spots.
15. **The Proxy Awards Already Happened** (#26). The chat wrote this scene itself. Use an anonymous reenactment if the people involved want it.

## How to read the results

- All times are Asia/Dhaka. The export contains 6,945 rows, including three from December 31, 2025. The 2026 rows cover January 1 at 00:03 through December 5 at 20:57. Treat December as partial and rerun before a year-end release.
- **Post** means a 2026 message after excluding admin events, unsends and Messenger-generated bumps. This leaves **6,480 posts**, **5,957 nonblank text posts**, **59 posting sender IDs** and **68 member records**. Members can have multiple export identities. Group by IDs and use the nickname for display. Shortened names below are for readability.
- **Reaction** means a reaction by someone other than the author on an eligible post. There are **6,114** on **2,116** posts. The two renderings of 2️⃣ are counted together. A **reply** means an explicit reply to another author's eligible 2026 post. There are **1,943**. Thread proximity, mention text and reactions do not imply a reply, a read or a relationship.
- Unless a picker says otherwise, SQL count rankings sort highest first and break ties by stable ID or chronological order as specified. Evidence identifies audit samples or the actual posts in a scene. A sample can establish the count's input without being suitable for replay.
- Labels were incomplete when checked. One snapshot joined **829 of 5,957 eligible text IDs** across six months. All label-based annual awards below say **needs labels**. Join by message ID, deduplicate IDs, validate fields, track eligible coverage by author and month, and rerun after full coverage or disclose the missing cohort. A missing label is missing data.
- Replay source material inside the private class site. Keep raw IDs in the admin's review data. Drop health, family, religious disputes, political or disciplinary conflict, romance, body remarks, personal money details and actual grades or failures from joke cards. Ask people before publishing sensitive or identifiable exchanges, and screen media for faces, marks, contact details and screenshots of other chats.
- The source fields are documented in the [data guide](/home/inj-src/.t3/projects/sec-a-wraped/data/README.md). Scene rules refer to the [local timeline](/home/inj-src/.t3/projects/sec-a-wraped/data/analysis/timeline.jsonl). The SQL at the end defines the common inputs and ranking rules.

## 1. Leaderboards and awards

| # | Award and what it shows | Compute | Snapshot and evidence | Fun / risk |
|---|---|---|---|---|
| 01 | **Always Online** / *Group-ei thaki*. Who kept the chat moving? | Rank `b` rows by `sender_id` with the member query below. | Brinto **774**, Kaif **682**, NEON **663**. `mid.$gACEpeaNbyYOhptm7p2bdZR1u5H9I`, `mid.$gACEpeaNbyYOhptxrxmbdZcr8m8xA`. | Low. Celebrate participation without calling anyone addicted. |
| 02 | **@everyone FM** / *Shobai shunen*. Who reached for the section-wide mic? | Rank `b` per sender where `text ~* '@everyone\M'`. Count one per matching post. | Brinto **116**, Raja **83**, Moon **19**. Across the chat **330** from **30** senders. `mid.$gACEpeaNbyYOhuICM2GbhztA9S4pp`, `mid.$gACEpeaNbyYOhszuxmWbgfZWbYFpv`. | Low. Frame it as doing CR duty with a very loud button. |
| 03 | **Night Owl** / *Raat jagar duty*. The midnight-to-5 a.m. shift. | Rank `b` per sender where `extract(hour FROM local_ts) < 5`. | NEON **65**, Brinto **56**, Kaif **50**. `mid.$gACEpeaNbyYOhptxrxmbdZcr8m8xA`, `mid.$gACEpeaNbyYOhpt0rSWbdZfezIo-6`. | Low. Shows posting hours. Keep sleep, health and private routines out of the joke. |
| 04 | **First Shift CR** / *Shokaler shift*. Who sends the early bulletin? | Rank all `b` senders where `extract(hour FROM local_ts) BETWEEN 5 AND 8`. The title is a joke. | Brinto **26**, NEON **11**, Raja **10**. `mid.$gACEpeaNbyYOht-ZmyGbhqElLlW_s`, `mid.$gACEpeaNbyYOluQGuXmfh7xjrPQlU`. | Low. Morning posting award for anyone, including members without a CR title. |
| 05 | **Reaction Magnet** / *Reaction-er chumbok*. Most reactions earned across the export. | Rank `r` by `sender_id`. | Brinto **740**, NEON **713**, Raja **477**. `mid.$gACEpeaNbyYOhpvpvtWbdbUjBDVlK`, `mid.$gACEpeaNbyYOld7G-9WfRmxx9wUUg`. | Low for totals. Reaction volume mixes laughter, sympathy, agreement and other responses. |
| 06 | **Hype Button** / *React dite bhule na*. Who showed up with the most taps? | Rank `r` by `actor_id`. | Palash **560**, Riyad **490**, Utsho **364**. `mid.$gACEpeaNbyYOhptm7p2bdZR1u5H9I`, `mid.$gACEpeaNbyYOhpvpvtWbdbUjBDVlK`. | Low. Friendly substitute for a popularity contest. |
| 07 | **The Replier** / *Reply charbe na*. Who made the most use of the actual reply button? | Rank `p` by `sender_id`. | Kaif **179**, Brinto **154**, Di Pro **144**. `mid.$gACEpeaNbyYOhpty9kmbdZd3tILCM`, `mid.$gACEpeaNbyYOhv9ByrGbjosyPnN4S`. | Low. Shows participation in threads. |
| 08 | **The Reply Inbox** / *Uttor ashche*. Whose posts drew the most direct replies? | Rank `p` by `target_id` and use `parent_mid` as evidence. | Brinto **321**, Kaif **175**, NEON **149**. `mid.$gACEpeaNbyYOhpt0rSWbdZfezIo-6`, `mid.$gACEpeaNbyYOhpt0HYWbdZfBymAyM`. | Low for totals. Check individual reply chains before showing them. |
| 09 | **SEC A Laugh Track** / *Haha-r malik*. Who drew the most Messenger 😆 reactions? | Rank `r` by `sender_id` where `emoji = '😆'`. | NEON **425**, Siam **206**, Brinto **155**. `mid.$gACEpeaNbyYOhulw9wGbiRb00dnb-`, `mid.$gACEpeaNbyYOiCEGW02b1vxLunQ79`. | Low for totals. Laughter can have a target, so manually pick any clips. |
| 10 | **Gallery Regular** / *Screenshot diye bujhai*. Most posts with something attached. | Rank `b` per sender where `EXISTS (SELECT FROM attachments a WHERE a.message_id=b.message_id)`. | NEON **74**, Raja **41**, Aabir **29**. `mid.$gACEpeaNbyYOhwID5G2bjzuwMI53X`, `mid.$gACEpeaNbyYOhwC5p9WbjukUg4d0W`. | Low for counts. Review attachment content before replay. This count covers links with stored attachment rows too. |
| 11 | **The PDF Plug** / *File ase amar kache*. Who dropped the most file attachments? | Rank `b` where `EXISTS (SELECT FROM attachments a WHERE a.message_id=b.message_id AND a.attachment_type=6)`. The export's type 6 includes application files. | Rayan **6**, Injamul **5**, NEON **5**. `mid.$gACEpeaNbyYOiIlBUtmb8Qr7D5pgh`, `mid.$gACEpeaNbyYOj-wQsy2dyb7YePJXu`. | Low for counts. Check MIME before calling a specific file a PDF. Avoid circulating marked work. |
| 12 | **CT Weather Desk** / *Ajker CT update*. Who brought up class tests the most? | Rank `b` per sender with the CT pattern below. | Brinto **28**, Moon and Kaif **23 each**. `mid.$gACEpeaNbyYOhveeUfGbjKJHrkR4D`, `mid.$gACEpeaNbyYOiCEWf42b1wBWC6cR8`. | Low if the gag is about the timetable. Keep grades, academic failures and individual anxiety out. |
| 13 | **Routine Maintainer** / *Routine-er maintainer*. The people who kept the timetable in the chat. | Rank `b` per sender with the routine pattern below. | Aabir **14**, Mahin **12**, NEON **11**. `mid.$gACEpeaNbyYOmd9xU4mgRpcJy68em`, `mid.$gACEpeaNbyYOj123ep2dpiiWqLosG`. | Low. The GitHub release gives Aabir a specific positive payoff. The count covers mentions by any author. |
| 14 | **Roll-Call Narrator** / *Attendance-er khobor*. Who discussed the roll call? | Rank `b` per sender with the attendance pattern below. | Palash, Brinto and Moon **3 each**. `mid.$gACEpeaNbyYOjzZtY7mdnFYN5TNHE`, `mid.$gACEpeaNbyYOjjsQ9NWdXX7zkfEGS`. | Medium. A neutral attendance keyword award can work. Leave actual attendance sheets and proxy names offscreen. |
| 15 | **Proxy Trophy** / *Proxy-r cup*. A cardboard trophy for talking about proxy lore. | Rank `b` per sender with the proxy pattern below. | Kaif **3**, Palash **2**, Utsho **2**. Section total **16** keyword posts. `mid.$gACEpeaNbyYOjzaFj8mdnFwXLhLXy`, `mid.$gACEpeaNbyYOjzZ8_X2dnFn0oKVzb`. | High. A joke or claim can look like an allegation of misconduct. Publish a group total or an anonymous, approved reenactment. |
| 16 | **Auto Negotiator** / *Auto hobe naki?* The members who kept the word “auto” in circulation. | Rank `b` per sender with the auto pattern below. Review keyword matches before naming the award. | Mahin **6**, Kaif **5**, Moon **4**. `mid.$gACEpeaNbyYOiRlpoNGcFRUlbr0Rf`, `mid.$gACEpeaNbyYOiDRRRHGb288Escfd6`. | Medium. Use the class-wide wish for an auto, with examples screened for grade or exam disputes. |
| 17 | **The Bump Department** / *Up diye gelam*. Who brought old messages back to the top? | Rank `y` per sender where `NOT coalesce(is_unsent,false) AND text ~* ' bumped .+message$'`. | Di Pro **24**, Brinto **7**, Fahim **4**. `mid.$gACEpeaNbyYOhv9DTJWbjouJCW-Sh`, `mid.$gACEpeaNbyYOhptncnGbdZSP_P8Cg`. | Low. A playful exception to the usual post count. |
| 18 | **The No. 2 Button** / *Dui chap*. The unofficial reaction remote has a very popular number key. | Filter `r.emoji='2⃣'`. Count all rows and rank `actor_id` for the podium. | **156** taps. Riyad **35**, Utsho **25**, Mahin **17**. `mid.$gACEpeaNbyYOiDT3-K2b2_0oKsX2O`, `mid.$gACEpeaNbyYOj1lEY52dpQvO75vCX`. | Low for totals. Present the key as a running gag and let its meaning stay open. The most-tapped examples include conflicts, so use screened posts. |
| 19 | **Top Helper** / *Section-er support desk*. Thank the people who made the class easier to get through. | **Needs labels.** Join eligible text to `helpful=1` and `kind IN ('answer_help','info_share','academic')`. Count distinct message IDs by sender. Display top 3 with an approved example that gives a concrete answer, link or correction. | Candidate for screening: Injamul's November resource post, `mid.$gACEpeaNbyYOoVDs2BWiIvXop3mYL` with **16** reactions. | Low. Give credit for useful contributions and suppress links to private materials. |
| 20 | **Top Larper** / *Main character bhai*. Affectionate award for obvious exaggeration or committed role-play. | **Needs labels.** Rank distinct eligible IDs per sender with `larp=1 AND (funny>0 OR kind='brag_larp')`. Review the top candidates in context and recount after exclusions. | No annual podium yet. The January 20 “first seven slides” line had **8** reactions, `mid.$gACEpeaNbyYOiDUe9KWb3AJ7XWsku`. It is a candidate for review. | Medium. Call it **Commitment to the Bit** on the public card. Skip real claims, targets and grade jokes, and ask the winner before posting. |
| 21 | **Soft Landing** / *Bondhu ache*. Thank the classmate who made the chat kinder. | **Needs labels.** Rank distinct eligible IDs per sender where `wholesome=2` and `kind IN ('wholesome_support','hype_celebrate')`. Review examples by hand. | Raiyan's April hackathon congratulations earned **22** reactions, `mid.$gACEpeaNbyYOjyF6DJWdlxk33uYmM`. That is a candidate, pending its label and review. | Show celebrations people already shared with the class. Private difficulties and support around health or family stay private. |
| 22 | **Every Post Lands** / *Kom post, beshi react*. Who gets reactions on the biggest share of their posts? | Per sender with at least 30 `b` rows, divide eligible posts having at least one `r` row by eligible posts. Sort by the unrounded fraction, then post count descending and sender ID. | Injamul **38/69 (55.1%)**, Omi **18/35 (51.4%)**, Ishtiaque **30/63 (47.6%)**. `mid.$gACEpeaNbyYOhv9o79GbjpTx8XdGf`, `mid.$gACEpeaNbyYOhpt4kbGbdZjassWJA`. | Low. Good way to surface members outside the volume podium. |

## 2. Moments to replay

### 23. SEC A MasterChef / *Amader masterchef*

Raja's thank-you to the cooks got more reactions than anything else in the export.

- **Compute.** Count `r` by post and sort by count descending, then post time and ID. For the two-scene cut, start with Siam's “Please don't cook uss” on **July 7, 19:27** with **2** reactions, `mid.$gACEpeaNbyYOlbgjipmfPMOZHTXu7`, then Raja's thank-you on **July 9, 16:29** with **30**, `mid.$gACEpeaNbyYOld7G-9WfRmxx9wUUg`.
- **Podium.** Raja's cookout thank-you **30**. Shihab's media post on **January 5, 13:20** **25**, `mid.$gACEpeaNbyYOhvkzdg2bjQeS4kh-R`. Rayan's media post on **February 20, 21:51** **23**, `mid.$gACEpeaNbyYOirQUKqGce7-wHzy-6`, tied with Palash's **July 21, 18:18** media post, `mid.$gACEpeaNbyYOlteIf12fhJzM42z9H`.
- **Fun / risk.** Give the cooks their moment. The media runners-up need a local content review before any replay.

### 24. One Post, Whole Laugh Track / *Ek poste haha*

Put the three loudest laughs on screen as a reaction-count race.

- **Compute.** Same post ranking as #23 after filtering `r.emoji='😆'`.
- **Podium.** Shihab's **January 5, 13:20** media post **22**, `mid.$gACEpeaNbyYOhvkzdg2bjQeS4kh-R`. Palash's **January 26, 21:29** callback **17**, `mid.$gACEpeaNbyYOiLDGJhGb-uxA0wAAq`. Palash's **March 20, 20:29** salami reminder **17**, `mid.$gACEpeaNbyYOjPOwUaWdC6bQz6m4G`. Raiyan's **August 30, 12:04** media post also had **17**, `mid.$gACEpeaNbyYOmgoqqxGgUUUuRMoog`.
- **Fun / risk.** A laugh can be at someone's expense. The salami story can be told without the tagged account or shared link; hold the callback and media until screened.

### 25. Routine vFinal_FINAL / *Routine abar fixed*

The April timetable debate gets an opening statement and one very short closing statement.

- **Compute.** Count `b` in `[2026-04-19 14:37, 2026-04-20 11:36)`. **170** posts by **23** senders, with **156** reactions received by those posts.
- **Playback.** **April 19, 15:32** Brinto's line about the collective decision, **10** reactions, `mid.$gACEpeaNbyYOj1lrSLmdpRWGfvsio`. **April 20, 11:35** “Previous routine is fixed,” **6**, `mid.$gACEpeaNbyYOj2qhGQGdqWL6ShmHe`.
- **Fun / risk.** Medium. Make the schedule the punchline. Trim blame, disputes over whose input counted and names of other sections or staff in the argument.

### 26. The Proxy Awards Already Happened / *Proxy purushkar*

Two thank-yous turned into a mock ceremony the chat had already written for itself.

- **Compute.** Count `b` in `[2026-04-17 22:49, 22:57)` and replay the hand-selected posts. **34** posts, **12** senders and **47** reactions on those posts.
- **Playback.** **April 17, 22:51** the mutual thank-you lands with **9** reactions, `mid.$gACEpeaNbyYOjzaAJb2dnFq_NRBcx`. **22:52** announces the “best proxy award,” **6**, `mid.$gACEpeaNbyYOjzaFj8mdnFwXLhLXy`.
- **Fun / risk.** High. Retell it as a fictional roll-call sketch with names, tags and rolls removed. Brinto followed the thank-you with a request to keep it private, so ask before any adaptation. Drop it if there is hesitation.

### 27. Salami in Assignment Format / *Salami hishebe assignment*

When someone asks for Eid salami, the CR offers an assignment. The counteroffer is more vacation.

- **Compute.** Count `b` in `[2026-03-15 14:40, 15:40)`. **5** posts from **5** senders and **12** reactions on those posts. Pull the two punchlines by ID.
- **Playback.** **March 15, 14:50** the assignment offer has **6** reactions, `mid.$gACEpeaNbyYOjIfXIo2c8LB9i5-TO`. **15:39** the extra-leave counteroffer has **5**, `mid.$gACEpeaNbyYOjIiL9V2c8N250exW8`.
- **Fun / risk.** Low with these two lines. Roast the workload. Remove payment requests, account information and private money references.

### 28. The 402-Message Day / *Group gorom chhilo*

The day the CT boycott conversation took over the thread. Let the counter fill the screen before showing any quotes.

- **Compute.** Rank `b` by `local_ts::date`. On January 20 count the `[20:00, 22:00)` window and its senders. It holds **380** of that day's **402** posts and **30** of its **31** posting senders.
- **Podium.** **January 20** **402**, **April 6** **147**, **April 19** **143**. Two January 20 anchors are the poll coordination at **20:23**, `mid.$gACEpeaNbyYOiDQ-r32b28pfG-PBy`, and the time of the call at **21:21**, `mid.$gACEpeaNbyYOiDUQ552b2_7wvedDe`.
- **Fun / risk.** High for replay, low for the aggregate. This was a real disagreement. Drop adversarial votes, accusations, staff details and who took which side. A two-hour animation can tell the story by itself.

### 29. One More Week, Please / *Final ek week pichai?*

Start with the midnight request and reveal next afternoon's finals update.

- **Compute.** Filter `b` to `[2026-04-06 00:41, 2026-04-07 15:29)`. This is a time window around the negotiation, with **232** posts by **28** senders. Pin the setup and payoff by ID.
- **Playback.** **April 6, 00:41** one-week postponement question, **4** reactions, `mid.$gACEpeaNbyYOjkDjEsGdXvN7ahJPy`. **April 7, 15:12** final postponed announcement, **8**, `mid.$gACEpeaNbyYOjmHw-bmdZzb1G6msQ`.
- **Fun / risk.** Low for the two anchors. Don't imply the opening message caused the decision or pull in actual exam outcomes.

### 30. The Patch That Shipped / *Routine-er source code*

Aabir put the routine on GitHub and Siam proposed a maintenance fee.

- **Compute.** Replay the two IDs below in time order. Count `r` for each. For a second card, use Aabir's **14** routine keyword posts from #13.
- **Playback.** **August 28, 10:18** Aabir shares the source and CSS themes, **3** reactions, `mid.$gACEpeaNbyYOmd9xU4mgRpcJy68em`. **September 5, 22:56** Siam proposes 100 taka per change, **4**, `mid.$gACEpeaNbyYOmo8VraGgcoAiLBXDq`.
- **Fun / risk.** Low. Present pricing as the punchline. A screenshot of fake release notes can avoid automatically resurfacing a repo URL.

### 31. The Lecture Vault Drop / *Resource paise*

Give the late-November study resource the same dramatic entrance as a meme.

- **Compute.** Pull the post below and count `r` by its ID. For a resource shelf, curate posts from #19 once labels are complete.
- **Playback.** **November 28, 22:21**, Injamul shares a lecture transcript repository and gets **16** reactions, `mid.$gACEpeaNbyYOoVDs2BWiIvXop3mYL`.
- **Fun / risk.** Low for the credit. Get permission before replaying recordings or identifying anyone quoted in a transcript.

### 32. The Crowd Had Follow-Ups / *Shobai reply dilo*

Find the post with the most direct responses and open it as a branching chat scene.

- **Compute.** Rank `p` grouped by `parent_mid` by reply count, parent time and ID. Count distinct repliers. Use the parent's timestamp for the date.
- **Podium.** Mariya's presentation reschedule proposal on **August 16, 10:21** **9** replies from **9**, `mid.$gACEpeaNbyYOmOhKinWgCM1UMpWnT`. Sojib's media post on **February 1, 20:55** **7** from **7**, `mid.$gACEpeaNbyYOiSvjRqmcGbOHJGxcV`. Brinto's movement question on **September 10, 16:40** **7** from **7**, `mid.$gACEpeaNbyYOmvCzTM2giueJABuzG`.
- **Fun / risk.** Pick the first for replay. The other two qualify by count and need context review for conflict or identifying media.

### 33. The Good News Reel / *Bhalo khobor*

Show the section cheering for its own in between the deadline jokes.

- **Compute.** Use the three hand-selected congratulatory posts below. Count `r` per ID and rank by the count. The third message confirms a congratulations, with no award title stated in that message.
- **Shortlist.** **April 16, 22:21**, Raiyan congratulates Moon for the portfolio hackathon, **22**, `mid.$gACEpeaNbyYOjyF6DJWdlxk33uYmM`. **July 21, 17:41**, Palash's “Student of the year” line for Maisum, **17**, `mid.$gACEpeaNbyYOltcAi4WfhHraeHfhY`. **July 6, 12:39**, Moon congratulates Preetom and Maisum, **12**, `mid.$gACEpeaNbyYOlZ2x8pWfNicy9Bwy2`.
- **Fun / risk.** Low when the honorees approve. Keep a chat nickname or joke title attributed to the chat. Verify an official award before claiming one.

### 34. Opening Credits / *Bochor shuru, chuti koi?*

The first 2026 post says Happy New Year. Three minutes later someone has a condition.

- **Compute.** `ORDER BY local_ts,message_id LIMIT 1` on `b` for the opener. Count `b` in the first local hour. There were **44** posts from **16** members, and **13** posts used the Happy New Year phrase on January 1.
- **Playback.** **January 1, 00:03** Kaif greets everyone, **11** reactions, `mid.$gACEpeaNbyYOhptm7p2bdZR1u5H9I`. **00:06** NEON says the break needs to be extended first, **1**, `mid.$gACEpeaNbyYOhptxrxmbdZcr8m8xA`.
- **Fun / risk.** Low. Use this as the cold open before the first stat.

### 35. Extra Class, Extra Roles / *Extraa class chai chai*

Brinto brings up extra class. Utsho offers to teach it and Arafat asks Raja for more.

- **Compute.** Count `b` in `[2026-12-05 16:39, 16:47)` and select these beats in timeline order. **4** posts, **3** senders, **2** reactions.
- **Playback.** **December 5, 16:40** “tor extra class ami nitesi ay,” **1**, `mid.$gACEpeaNbyYOodw-xvmiRcpoNuNWv`. **16:46** “RAJA, Extraa ক্লাস চাই চাই,” **1**, `mid.$gACEpeaNbyYOodxUadGiRc_O7d3Mv`.
- **Fun / risk.** Low. A short acted sketch can land better than a larger recreation of the surrounding schedule dispute.

## 3. Pairs and reply patterns

| # | Idea | Compute | Snapshot and evidence | Fun / risk |
|---|---|---|---|---|
| 36 | **Direct Line to Brinto** / *Brinto-ke dhoro*. Which one-way reply channels were busiest? | Group `p` by `sender_id,target_id` and rank by count, then the two IDs. Use sample reply and parent IDs. | Moon → Brinto **41**, Kaif → Brinto **34**, Siam → Brinto **22**, tied with Di Pro → Brinto **22**. `mid.$gACEpeaNbyYOiDQokm2b28TagNVHL`, `mid.$gACEpeaNbyYOhpt1wzmbdZgrPTXQE`. | Low as a reply chart. It works as a CR switchboard gag. |
| 37 | **Two-Way Traffic** / *Dui dikei reply*. A conversation needs good numbers in both directions. | Group `p` by `least(sender_id,target_id),greatest(sender_id,target_id)`. Count each direction. Require positive counts both ways. Rank by the smaller directional count, then combined count, then IDs. | Siam ↔ Kaif **21/15**, Brinto ↔ Moon **12/41**, Brinto ↔ Kaif **12/34**. `mid.$gACEpeaNbyYOiDRyJvWb29c-jtNWd`, `mid.$gACEpeaNbyYOighWkH2cUNBWPlQtL`. | Low as visible interaction with both parties' approval. Keep the direction labels and drop any friendship ranking. |
| 38 | **The Reaction Fan Club** / *React-er regular*. Who kept appearing in whose reaction row? | Group `r` by `actor_id,sender_id`. Sort by tap count, then actor and sender IDs. | Palash → NEON **90**, Palash → Brinto **70**, Riyad → NEON **67**. `mid.$gACEpeaNbyYOhulw9wGbiRb00dnb-`, `mid.$gACEpeaNbyYOhz5_cWGbnlqVF7xq6`. | Medium for names. Ask both people before putting a pair on the slideshow. Avoid words like crush or stalker. |
| 39 | **The Whole Section Has Your Number** / *Shobar sathei reply*. Who replied across the widest range of classmates? | Per `p.sender_id`, count distinct `target_id`. Sort by people, then total replies descending and sender ID. | Raja **36** peers, Brinto **34**, Kaif and Di Pro **31** each. Kaif sends **179** replies to Di Pro's **144** and wins the volume tiebreak. `mid.$gACEpeaNbyYOh8nJ8kmbwS0u-6s5D`, `mid.$gACEpeaNbyYOh2aA8eWbqFrypemFj`. | Low. Credit the people who talk across the section. Avoid assigning a social rank. |
| 40 | **Fast Fingers** / *Reply ready*. Who landed the fastest typical reply within an hour? | Join `p.parent_mid=b.message_id`. Keep lags in `[0,3600]` seconds, require at least 15 qualifying replies per sender and rank by unrounded median lag ascending, qualifying count descending, sender ID. | Utsho **28.4 s** across **27** replies, Siam **36.7 s** across **103**, Moshiur **36.8 s** across **36**. One illustrative parent/reply pair is `mid.$gACEpeaNbyYOhpvpvtWbdbUjBDVlK` and `mid.$gACEpeaNbyYOhpvuPUGbdbZE7unBg`. | Low for the aggregate. The sample measures response time to one post. Use a screened example for playback. |
| 41 | **The Friendly Rematch** / *Dui bondhur rematch*. Find a funny repeat pairing that both participants want to show. | **Needs labels.** Among #37 pairs, count distinct eligible `p.message_id` per direction where the labeled reply has `funny=2` and `kind IN ('joke','roast')`. Require three reviewed, approved replies each way on at least two dates. Rank by the smaller approved directional count, then the sum and IDs. | Use **21/15** for Siam and Kaif as an interaction lead only. Candidate IDs from their overall pair, `mid.$gACEpeaNbyYOiDRyJvWb29c-jtNWd` and `mid.$gACEpeaNbyYOighWkH2cUNBWPlQtL`, are leads for context review. No qualified joke counts yet. | High if presented as a feud. Drop real disputes, romance or body jokes and any one-sided teasing. |

## 4. Group stats and charts

### 42. SEC A After Dark / *Raat-e group active*

Make a local-hour bar chart and let viewers switch to a weekday heatmap.

- **Compute.** Bucket `b` by `extract(hour FROM local_ts)`, or by `extract(isodow FROM local_ts),extract(hour FROM local_ts)`. Fill empty buckets with zero. For a separate best-ever hour, bucket by `date_trunc('hour',local_ts)`.
- **Podium.** **20:00** **840**, **21:00** **786**, **22:00** **780**. The top weekday bins are **Tuesday 21:00** **305**, **Tuesday 20:00** **204**, **Monday 20:00** **201**. January 20 alone put **225** posts into 21:00 and **155** into 20:00. Hour samples `mid.$gACEpeaNbyYOh2aA8eWbqFrypemFj` and `mid.$gACEpeaNbyYOh89dwCGbwpH4wnYGD`.
- **Fun / risk.** Low for the group chart. Exact posting hours are optional on personal cards.

### 43. The Semester Volume Knob / *Kon maash eto kotha?*

Give every month a bar and mark the bursts the group might remember.

- **Compute.** Group `b` by `date_trunc('month',local_ts)::date`. Optionally divide by the days covered in each month for a toggle. Use five observed days in December.
- **Podium.** **April 1,339**, **January 976**, **July 661**. Evidence `mid.$gACEpeaNbyYOj006mzmdoglah8T3L`, `mid.$gACEpeaNbyYOl064iF2fomi7Wes_h`.
- **Series, January to December.** 976, 427, 303, 1,339, 353, 273, 661, 347, 634, 552, 468, 147.
- **Fun / risk.** Low. Shade the partial December bar and add only captions the data or a checked chat post supports.

### 44. The Chat Took a Break / *Group chhutite*

Show the longest runs of zero observed posts and the message that woke the group up.

- **Compute.** Generate every local date from January 1 through the last date in `b`. Retain dates with no `b` post. Group consecutive dates with `d - row_number() OVER (ORDER BY d)::int`. Sort by streak length descending and start date ascending.
- **Podium.** **October 15–21, 7 days**. **March 2–7** and **March 9–14**, **6 days each**. **May 22–27** also had **6**. The October return started with Farhan's **October 22, 22:05** math-assignment question, `mid.$gACEpeaNbyYOnlaGsFGhZFxiJTWZe`.
- **Holiday callouts.** **March 16–19** had **0** posts. **March 20–22** had **94**, with the first explicit Eid Mubarak at **March 20, 18:46**, `mid.$gACEpeaNbyYOjPI1W1mdC0gMLD_GY`. An October Puja annotation requires the admin to verify the local academic calendar. The October lull itself is measured.
- **Fun / risk.** Low. Religious holidays can orient the timeline without assigning anyone a religion or asserting that a holiday explains an export gap.

### 45. The Reaction Palette / *Group-er emoji*

Give the top emoji their own bars, then let 2️⃣ interrupt the graphic.

- **Compute.** Group `r` by normalized `emoji`; rank by count descending and emoji. Color heart variants independently unless the graphic calls them a family.
- **Podium.** **❤ 1,981**, **😆 1,871**, **😢 646**. 2️⃣ sits at **156**. Evidence `mid.$gACEpeaNbyYOh3nyFE2brTc4FHRDU`, `mid.$gACEpeaNbyYOh2Srhymbp-WYbiQWo`.
- **Fun / risk.** Low. Emoji choices can reflect irony, applause, disagreement or support. Keep labels literal.

### 46. The Section Dictionary / *SEC A-r obhidhan*

A hand-picked vocabulary page for the words that make the export sound like this class.

- **Compute.** Use the regex table in the appendix on `b.text`. Each term counts once per matching post. Rank by matching post count, then term. For the slang podium, use the seven address or slang terms `bhai,bondhu,mama,pera,GOAT,treat,bro`.
- **Podiums.** The class vocabulary is **@everyone 330**, **CT 299**, **routine 89** among the terms `@everyone,CT,routine,auto,proxy`. The slang list gives **bhai/vai/ভাই 270**, **bondhu/বন্ধু 88**, **mama/মামা 68**. Next in that list are **treat 34** and **pera 23**. Evidence `mid.$gACEpeaNbyYOh4k-W6mbsQpNzlUcN`, `mid.$gACEpeaNbyYOhpt1wzmbdZgrPTXQE`.
- **Fun / risk.** Low. This is a dictionary of nominated terms. Banglish spellings vary, and substrings can match other uses. Screen the quote for each term.

### 47. Script Switch / *Bangla, Banglish, both*

Show how often a message fits Bangla and Latin script into the same line.

- **Compute.** Use `b` with `length(btrim(text))>0`. Test `text ~ '[ঀ-৿]'` for the Unicode Bengali block and `text ~ '[A-Za-z]'` for Latin ASCII letters. Bucket into both, first only, second only or neither.
- **Breakdown.** **Latin only 4,302**, **Bangla block only 788**, **both 548**, **neither 319**. Evidence `mid.$gACEpeaNbyYOh2aA8eWbqFrypemFj`, `mid.$gACEpeaNbyYOh1KfetGbo2cIPL9BY`.
- **Fun / risk.** Low. The script counts are exact under these regexes. Treat them separately from language identification, since Banglish and English can share the same script.

### 48. The Emoji Weather Map / *Maasher mood board*

Make each month's most-used reactions visible and offer a one-tap switch between headcounts and shares.

- **Compute.** Group `r` by month of the post and emoji, then divide by all reaction rows that month for the share view. Count ❤, 😆 and 😢 explicitly and give all other emoji an “other” series. A label-based overlay **needs labels**. Count `kind` or `topic` once per joined eligible text ID per month and divide by that month's matched label count.
- **Three samples.** January **😆 426 / ❤ 359 / 😢 67**. April **❤ 441 / 😆 267 / 😢 108**. July **❤ 288 / 😆 128 / 😢 57**. Evidence `mid.$gACEpeaNbyYOh2Srhymbp-WYbiQWo`, `mid.$gACEpeaNbyYOj1244eGdpijuQkVLb`.
- **Fun / risk.** Low if the legend says what it measures. The 😂/😆/😢 mix is a reaction pattern. Leave emotional diagnosis out.

### 49. Student of the Year Chorus / *Shobai ekshathe congratulation*

Animate the repeated congratulations as voices joining in, then compare it with two other common greetings.

- **Compute.** Count matching posts and distinct senders for three explicit event windows. July 21 matches `student of the year.*maisum`. January 1 matches `happy[[:space:]]+new[[:space:]]+year`. March 20–22 matches `eid[[:space:]]+mubarak|ঈদ[[:space:]]+মোবারক`. For exact copies, group the July results by `regexp_replace(lower(btrim(text)),'[[:space:]]+',' ','g')`.
- **Podium by posts.** March Eid greeting **16 posts / 15 senders**, New Year **13 / 12**, July congratulations **7 / 7**. Five July posts had the same normalized text. Evidence `mid.$gACEpeaNbyYOltcAi4WfhHraeHfhY`, `mid.$gACEpeaNbyYOltcKXjmfhH1NMEjTo`.
- **Fun / risk.** Low with Maisum's approval. Make the chorus the joke and leave open whether people were riffing or sincerely congratulating him.

### 50. Your Year in Chapters / *Maash ghurai*

Put the year's scenes on a scrollable timeline with dates only a classmate could recognize.

- **Compute.** Create a curated list of approved anchor IDs. Sort by each ID's `b.local_ts`. Attach the selected scene's count from #23–35 and use monthly volume from #43 for background height. A label-powered “more from this chapter” drawer **needs labels**. Within a chapter window, rank eligible `highlight=1` text by `funny+wholesome` descending, then reaction count descending, time and ID, and review each excerpt.
- **Ready chapters.** January 1 first hour **44** posts. January 20 **402** posts. March 15 assignment salami mini-scene **5** posts. April 19–20 routine debate **170** posts. July 9 cookout thank-you **30** reactions. August 28 source post **3** reactions. September 5 maintenance-fee joke **4** reactions. October 15–21 **7** silent dates. November 28 lecture vault **16** reactions. December 5 extra-class sketch **4** posts. First and later anchors `mid.$gACEpeaNbyYOhptm7p2bdZR1u5H9I` and `mid.$gACEpeaNbyYOodxUadGiRc_O7d3Mv`.
- **Fun / risk.** Low with the screened anchor list. Leave unresolved disputes out of the default scroll.

## 5. Personal wrapped cards

| # | Card | Compute | Snapshot and evidence | Fun / risk |
|---|---|---|---|---|
| 51 | **My SEC A Receipt** / *Amar bochorer hisab*. One card for your posts, replies given, active days, and reactions given and received. | Left join preaggregated `b` by sender, `p` by sender and `r` by sender and actor to `members.contact_id`. Count distinct local post dates. Use zero for a missing aggregate. | Three high-volume sample cards, in posts / active days / replies sent / reactions given / reactions received order. Brinto **774 / 158 / 154 / 170 / 740**, Kaif **682 / 131 / 179 / 310 / 377**, NEON **663 / 143 / 45 / 310 / 713**. `mid.$gACEpeaNbyYOhpt0rSWbdZfezIo-6`, `mid.$gACEpeaNbyYOhptm7p2bdZR1u5H9I`. | Low on a member's own card. Let the member choose which numbers to share. |
| 52 | **Quiet Mode** / *Silent supporter*. Give low-posting members a card without a public bottom ladder. | Left join per-member `b` counts with `r` counts by actor. Put people into **0**, **1–4**, and **5+** posted bands. Separately count zero posters with any reaction. | **9** member records at zero, **9** at 1–4, **50** at 5+. **3** zero-post records reacted at least once. Evidence for zero is the absence of that member's post IDs in `b`, so there is no message to cite. | Medium if called “Ghost” publicly. Show “Quiet Mode” privately. The card can thank people for reactions without suggesting they read everything. |
| 53 | **Your Bookends** / *Prothom ar shesh line*. Pair someone's first post with their last eligible post in the export. | For each sender choose `first_value(message_id)` ordered by time and ID in ascending and descending order, or use two `DISTINCT ON (sender_id)` queries. If both IDs are the same, show one post. | First three senders to appear were Kaif **00:03**, Di Pro **00:04**, Priashis **00:06** on January 1. Kaif's two anchors are January 1 and **December 5, 20:57**, `mid.$gACEpeaNbyYOhptm7p2bdZR1u5H9I` and `mid.$gACEpeaNbyYOod_r9oGiRrWs6GZTT`. | Private preview. Let members swap either bookend if it contains a sensitive subject or quotes another person. |
| 54 | **Attendance in the Chat** / *Group-e present*. Reward a string of consecutive posting days with a harmless “present” stamp. | Use distinct `(sender_id,local_ts::date)`. Group consecutive dates by `d-row_number() OVER (PARTITION BY sender_id ORDER BY d)::int`. Take the longest per member, breaking ties by earliest start. | Raja **13 days, April 16–28**, Brinto **11, March 28–April 7**, NEON **8, September 26–October 3**. `mid.$gACEpeaNbyYOjxdLZ4WdlI2KfjFYv`, `mid.$gACEpeaNbyYOjYhM4dWdMM3s-BA1y`. | Low. Use the stamp for chat participation and keep any attendance records off the site. |
| 55 | **Your Headliner Month** / *Amar shera maash*. A member's own monthly bars with their busiest month in a different color. | Count `b` by sender and month. Rank months within sender by count descending and month ascending. Give members with no eligible posts a Quiet Mode card. | Highest sample month totals are Brinto **April 222**, Kaif **January 136**, NEON **October 99**. `mid.$gACEpeaNbyYOj0vaKbWdobE-Y0NuA`, `mid.$gACEpeaNbyYOnJM0ecGg84fbzjMbf`. | Low. A member can compare their bar with the group total without a public rank. |
| 56 | **The Emoji They Gave You** / *Amar react-er mukh*. Let someone's top received reaction pick their card's color. | Group `r` by sender and emoji. Sort by count descending and emoji; show the top three and use the first as the accent. For fewer than 10 received reactions, use a neutral color and the count if the member wants it. | NEON **😆 425 / ❤ 109 / 😢 59**. Brinto **❤ 285 / 😆 155 / 😢 78**. Raja **❤ 215 / 😢 86 / 😆 49**. `mid.$gACEpeaNbyYOhulw9wGbiRb00dnb-`, `mid.$gACEpeaNbyYOld7G-9WfRmxx9wUUg`. | Low if framed as a palette. An emoji does not diagnose the recipient or define their sense of humor. |
| 57 | **Your Chosen Line** / *Amar dialogue*. Offer each member three excerpts and let them choose the line their card prints. | **Needs labels** for automated suggestions. Within sender, select eligible `highlight=1` rows approved for quoting. Sort by `greatest(funny,wholesome)` descending, total reactions descending, then time and ID. Fill empty slots with approved member nominations. | Three seeded options across three cards are the finals announcement **8**, the assignment salami offer **6** and the extra-leave retort **5**. `mid.$gACEpeaNbyYOjmHw-bmdZzb1G6msQ`, `mid.$gACEpeaNbyYOjIfXIo2c8LB9i5-TO`, `mid.$gACEpeaNbyYOjIiL9V2c8N250exW8`. No automatic rankings yet. | Opt in before screenshots. Preserve the original phrasing and give a short gloss when helpful. Let members hide the card. |

## 6. Interactive and fun formats

| # | Format | Compute or build rule | Seed rounds and evidence | Fun / risk |
|---|---|---|---|---|
| 58 | **Who Said This?** / *Ke bolse?* Three author buttons and one revealed receipt. | Use the three approved candidate IDs below. Read the author from `b.sender_id`. For two distractors take other senders in a one-hour window centered on the post, ranked by post count then ID. Exclude people who repeated the line. Fall back to approved distractors from that month. | Brinto's finals postponement **8** reactions, `mid.$gACEpeaNbyYOjmHw-bmdZzb1G6msQ`. Raja's assignment salami **6**, `mid.$gACEpeaNbyYOjIfXIo2c8LB9i5-TO`. Siam's proposed 100 taka routine fee **4**, `mid.$gACEpeaNbyYOmo8VraGgcoAiLBXDq`. | Low for screened jokes. Let people tap past any quote. |
| 59 | **Guess the Month** / *Kon maasher kotha?* Show a clue, then reveal it on the timeline. | Pick three approved scene IDs from distinct months. The answer is the numeric month of `b.local_ts`. Offer the previous and next calendar month as wrong choices. Show the date and count on reveal. | Salami assignment **March 15, 6** reactions, `mid.$gACEpeaNbyYOjIfXIo2c8LB9i5-TO`. Cookout **July 9, 30**, `mid.$gACEpeaNbyYOld7G-9WfRmxx9wUUg`. Lecture Vault **November 28, 16**, `mid.$gACEpeaNbyYOoVDs2BWiIvXop3mYL`. | Low. Keep the prompts short and use an authorized text clue if a photo is unsuitable. |
| 60 | **Guess the Reaction Count** / *Koyta react?* Slide a number, then watch the actual pile appear. | For each approved post use `count(*) FROM r WHERE message_id=...`. Award one point within two taps and a second point for the exact count. Include a next button independent of the score. | Cookout **30**, Moon hackathon congrats **22**, Lecture Vault **16**. `mid.$gACEpeaNbyYOld7G-9WfRmxx9wUUg`, `mid.$gACEpeaNbyYOjyF6DJWdlxk33uYmM`, `mid.$gACEpeaNbyYOoVDs2BWiIvXop3mYL`. | Low. Choose positive messages to keep the game away from public embarrassment. |
| 61 | **CT Forecast** / *CT hobe naki?* Guess which date generated the most CT chatter before the weather report comes in. | Filter `b` using the CT pattern, bucket by local date, sort by count descending and date ascending. Use the top three as the answer and distractors. Reveal word-hit counts and avoid claiming that a test happened just because chat got busy. | **January 20 83**, **April 7 14**, **January 19 13**. `mid.$gACEpeaNbyYOiCu4Ju2b2ajDc0M32`, `mid.$gACEpeaNbyYOjmglAamdaMP1WXB_K`. | The aggregate is safe. Use the verified schedule update from April as an example instead of replaying the boycott. |
| 62 | **Ship the Routine** / *Routine change kore dekho*. Drag two fictional course slots around and reveal the real April decision. | Use April 19–20 as a fixed story. Pull #25's two anchors and #30's source-release post. Count the historical **170** posts in #25's window. The drag exercise uses dummy time slots and has a single authored reveal. | The screen opens with Brinto's April 19 post, **10** reactions, then reveals the April 20 update, **6**. A final fake release note points to Aabir's August 28 source post, **3**. `mid.$gACEpeaNbyYOj1lrSLmdpRWGfvsio`, `mid.$gACEpeaNbyYOj2qhGQGdqWL6ShmHe`. | Low if the interaction ribs scheduling. Omit competing sections and staff names. Label the drag board as a game. |
| 63 | **The 2️⃣ Remote** / *Dui chaple ki hoy?* A giant button cycles through three captions the group can give its favorite number. | Normalize `r.emoji` as above, count 2️⃣ taps and actor totals as in #18. Let viewers cycle fictional captions such as “sohomot,” “aro bolo” and “context koi?” The captions are written for the game. | Total **156**, with Riyad **35**, Utsho **25**, Mahin **17**. `mid.$gACEpeaNbyYOiDT3-K2b2_0oKsX2O`, `mid.$gACEpeaNbyYOj1lEY52dpQvO75vCX`. | Low. The interactive overlay can use a fake chat bubble and avoid guessing what a real reactor meant. |
| 64 | **The Class Picks the Callback** / *Amader favourite line*. Let people vote for a favorite harmless running joke after the slideshow ends. | Seed from the three approved topic patterns `routine`, `auto` and `salami`. Display source frequency using #46's rule. If the site collects a ballot, count one vote per member per ballot and keep the viewer's vote private. Sort ballots by total descending, seed order for ties. | Nomination data, **routine 89**, **auto 43**, **salami 20** matching posts. `mid.$gACEpeaNbyYOj2qhGQGdqWL6ShmHe`, `mid.$gACEpeaNbyYOjIfXIo2c8LB9i5-TO`. Results start empty. | Low when the votes are for bits and nobody's name goes on the ballot. Keep the vote count and historical keyword count distinct. |

## Reproducing the counts

Paste the common `WITH` block before a query. The sections above specify the grouping keys, conditions, evidence or fixed playback IDs. The timestamp windows are half-open and use the local timezone.

```sql
WITH y AS (
  SELECT m.*, m.ts AT TIME ZONE 'Asia/Dhaka' AS local_ts,
         coalesce(nullif(u.nickname, ''), nullif(u.name, ''), 'Unknown') AS nick
  FROM messages m
  LEFT JOIN members u ON u.contact_id = m.sender_id
  WHERE m.ts >= timestamptz '2026-01-01 00:00:00+06'
    AND m.ts < timestamptz '2027-01-01 00:00:00+06'
), b AS (
  SELECT * FROM y
  WHERE NOT coalesce(is_admin_message, false)
    AND NOT coalesce(is_unsent, false)
    AND coalesce(text, '') !~* ' bumped .+message$'
), r AS (
  SELECT b.message_id, b.sender_id, b.local_ts, b.nick, re.actor_id,
         replace(re.reaction, U&'\FE0F', '') AS emoji
  FROM b
  JOIN reactions re USING (message_id)
  WHERE re.actor_id IS DISTINCT FROM b.sender_id
), p AS (
  SELECT b.message_id, b.local_ts, b.sender_id, b.nick,
         parent.message_id AS parent_mid, parent.sender_id AS target_id,
         parent.nick AS target_nick
  FROM b
  JOIN b parent ON parent.message_id = b.reply_to_message_id
  WHERE b.sender_id IS NOT NULL AND parent.sender_id IS NOT NULL
    AND b.sender_id <> parent.sender_id
)
```

The member-ranking template below uses the Laugh Track as an example. Swap its `eligible` query to implement the other awards. For reactions given, select `actor_id AS person`. For replies received, select `target_id AS person, parent_mid AS mid`. For a normal post award, select `sender_id AS person, message_id AS mid, local_ts FROM b` and apply the award's filter. Order by internal ID for ties and display the same count for tied entrants.

```sql
, eligible AS (
  SELECT sender_id AS person, message_id AS mid, local_ts
  FROM r
  WHERE emoji = '😆'
)
SELECT coalesce(nullif(m.nickname, ''), nullif(m.name, ''), 'Unknown') AS name,
       count(*) AS n, (array_agg(e.mid ORDER BY e.local_ts, e.mid))[1] AS sample_id
FROM eligible e
LEFT JOIN members m ON m.contact_id = e.person
WHERE e.person IS NOT NULL
GROUP BY e.person, m.nickname, m.name
ORDER BY n DESC, e.person
LIMIT 3;
```

Use this query for post rankings, optionally filtering the join by emoji. Removing `LIMIT` makes the ties visible. The timestamp belongs to the post.

```sql
SELECT b.message_id, b.local_ts, b.nick, count(*) AS n
FROM b JOIN r USING (message_id)
GROUP BY b.message_id, b.local_ts, b.nick
ORDER BY n DESC, b.local_ts, b.message_id
LIMIT 3;
```

To count a scene, replace the sample bounds. Posts and distinct senders come from `b`. Reactions join through the eligible posts and can arrive after the scene window.

```sql
, scene AS (
  SELECT * FROM b
  WHERE local_ts >= timestamp '2026-04-19 14:37'
    AND local_ts <  timestamp '2026-04-20 11:36'
)
SELECT count(*) AS posts,
       count(DISTINCT sender_id) AS senders,
       (SELECT count(*) FROM r JOIN scene USING (message_id)) AS reactions
FROM scene;
```

Keyword patterns use Postgres `~*`. Apply to one row per eligible post. Counts use this literal substring or word-boundary matching and cover only the spellings listed.

| Term | Regex |
|---|---|
| @everyone | `@everyone\M` |
| CT | `\m(ct\|class test)\M\|সিটি\|সিটির` |
| routine | `\mroutine\M\|রুটিন` |
| attendance | `\m(attend[ae]nce\|roll[ -]?call)\M\|এটেন্ডেন্স\|অ্যাটেন্ডেন্স\|রোল কল\|উপস্থিতি` |
| auto | `\mauto\M\|অটো` |
| proxy | `\mproxy\M\|প্রক্সি` |
| salami | `\msalami[a-z]*\M\|সালামি\|সালামী` |
| bhai | `\m(bhai\|vai)\M\|ভাই` |
| bondhu | `\m(bondhu\|bondho\|bandhu)\M\|বন্ধু` |
| mama | `\mmama\M\|মামা` |
| pera | `\mpera\M\|প্যারা` |
| GOAT | `\mgoats?\M\|গোট` |
| treat | `\mtreat\M\|ট্রিট` |
| bro | `\mbro\M\|ব্রো` |

In the Markdown table, the backslash before the pipe only escapes the column separator. For example, the executable CT condition is `text ~* '\m(ct|class test)\M|সিটি|সিটির'`. A keyword post can qualify for more than one term. Counts show matches and the scenes supply the meaning.
