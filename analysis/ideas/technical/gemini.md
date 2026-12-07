# RUET CSE 23 (SEC A) — 2026 Wrapped: Creative Ideas & Data Blueprint

> **Dataset scope:** 6,945 messages (`2025-12-31 15:56` to `2026-12-05 20:57`, Asia/Dhaka), 68 member rows, 6,163 reactions across 2,133 messages, 2,104 replies, 260 unsent messages, 152 edit rows, 156 admin events, 277 active calendar days.
> **Label status during research:** LLM labels in `data/analysis/labels/chunk_*.jsonl` were still generating (partial snapshot: ~1,560–2,517 of 6,005 text messages labeled). All pure-SQL / `timeline.jsonl` numbers below are **final**; all label-dependent ideas are marked **`needs full labels`** with exact recipes plus partial-label sneak peeks.

---

## Before You Build: 2 Essential Admin Notes

1. **Duplicate / Switched Facebook Accounts (Merge by Roll Number!):**
   Several classmates switched Facebook accounts mid-year. Merging by roll number before generating the final site prevents splitting stats:
   - **Farhan (`2303011`)**: `61557670343434` (`Farhan(2303011)`, 183 msgs) + `61593252057707` (`Farhan (2303011)`, 138 msgs, added Aug 12) → **321 msgs total** (jumps to #6 overall and #1 Conversation Starter!).
   - **Shoishob Islam Sojib (`2303039`)**: `61563414067178` (`Sojib-2303039`, 17) + `61591171582771` (`Shoishob Islam Sojib`, 12) + `100028894643366` (`Shoishob Islam SoJib`, 11) → **40 msgs across 3 accounts!**
   - **Dipannita (`2303030`)**: `61567776847919` (13 msgs) + `100022230094784` (1 msg).
   - Dormant 0-msg alt accounts to exclude from "Ghost" lists: `Tasin(2303019)` (`100090022507686`), `Ishti [2303023]` (`61568675245473`), `Mehedi[2303036]` (`100037191407671`), `Shahrima Aktar Sumi` (`100088153262567`), `Moshiur Rahman Hridoy` (`100067972421244`). Verify `Ibnay Sufian Mohammad Tasin` (`100069554239460`) and `Facebook user` (`100050195087375`).
2. **Global Safety Filter (Do Not Accidentally Burn Anyone):**
   - **Campus protests & teacher names:** Jan 26 (`বহিষ্কার` thread) and Sep 11–13 (`১১ দফা` / department Head boycott) involved real university politics and named teachers. **Exclude teacher names and real disciplinary/political disputes** from public roasts or the website if it could ever leak outside Sec A.
   - **Medical / health / personal breaks:** Exclude Rayan's leg-fracture message (`mid.$gACEpeaNbyYOmwuyffGgkadRtvaM2`, 17 😢), emergency blood-donation calls (`mid.$gACEpeaNbyYOj1gFEDWdpLv4XgrEJ`), and Arafat `[2303009]`'s Apr–Nov absence (potentially a semester drop/personal break) from jokes.

---

## My Top 15 Picks (Ranked for Maximum Laughs & Shareability)

1. **#2 — The Infinity Hearts (Signature Emoji Fingerprints):** Unbelievably specific to Sec A — Riyad owns **94.8%** of all `💚`, Raja owns **89.1%** of all `🖤`, Mom owns **89.9%** of all `😹`, Shihab owns **83.3%** of all `💜`, Kaif owns **59.2%** of all `🤍`, and Mom + Moon own **95.6%** of all `💙`. Instant viral screenshot.
2. **#25 — The Valentine's Day Love Triangle & 60-Second Rage-Quit (`2026-02-14`):** Siam texting Arafat like a clingy girlfriend, NEON getting "jealous," dramatically leaving the group at `20:23`, and Akash adding him back in the **exact same minute**. Peak Sec A cinema.
3. **#24 — The Great CT Boycott Uprising (`2026-01-20`):** 481 messages in one day, 32 classmates mobilized, legendary lines (`"কালকে যারা সিটি দিতে যাবি, ওরা জাতির শত্রু..."` and `"হেড স্যার আমাদের ১ বছরের জন্য বয়কট করল"`). The undisputed Season Finale episode of 2026.
4. **#26 — The Official "Best Proxy Award" Thread (`2026-04-17`):** Kaif literally handed out a "Best Proxy Award" in the chat to Di Pro for giving **4 attendances (3 proxies + his own) in a single class**, while Siam thanked his proxy squad.
5. **#27 — The Lost Phone Paradox (`2026-04-18`):** Labib asks `@everyone` if anyone left their phone behind; NEON replies `"মোবাইল রেখে গেলে এই মেসেজটা দেখবে কিসে 😭"`; Di Pro bumps NEON's message 3 minutes later. Pure 4-line comedy perfection.
6. **#7 — Fastest Thumb in RUET (`Lightning Reactor`):** Utsho only sent 34 messages all year, yet reacted 366 times with a **median reaction speed of 18.1 seconds** (top 10% under 5.6 seconds!). Hilarious contrast with Silent Supporter.
7. **#3 — Certified Stand-Up Comedian (`Sec A-r Hashir Machine`):** NEON collected **440 `😆`/`😹` reactions** — more than **double** 2nd place — AND the top 7 "Personal Laugh Track" pairs in the entire group are all different classmates laughing at NEON.
8. **#39 — 1st 30 vs 2nd 30: The Lab-Group Civil War:** Every RUET CSE student lives by "1st 30 vs 2nd 30." Putting Roll `01–30` (4,256 msgs, 0.86 reacts/msg) vs Roll `31–60` (2,506 msgs, 0.99 reacts/msg) on a live battle card is ultra-relatable.
9. **#13 — Motion Seconded Champion (`"2️⃣" / "3️⃣" Bolte Ostad`):** Sec A's signature Messenger habit of reacting `2️⃣`, `3️⃣`, `4️⃣`, `5️⃣` to second a complaint or CT-cancel plea — led by Riyad (43), Utsho (29), and Maisum (26).
10. **#30 — The "Rigged" 1st-30 CR Election & Crown Handover (`2026-11-20`–`23`):** Arafat ran a poll against Moon, won **16–1** (with Moon even voting for Arafat!), and 3 days later Brinto gave `[CR]` to Moon anyway.
11. **#9 — The Unofficial CR (`Badge Chara CR` — Civilian `@everyone` Abusers):** Stripping out the actual CRs reveals Kaif (18 pings — including `"Muri party kormochuri @everyone"`), Sanchita (17), and Siam (10) pinging all 68 classmates without a license.
12. **#10 — The Bump King (`Bump-er Badshah`):** Di Pro hit Messenger's "Bump" button **24 times** — 4× more than second place (Brinto, 6). A hyper-specific, zero-risk roast.
13. **#28 — The Feast of Sec A (`2026-07-09`):** Raja's cooking & feast celebration post got **30 reactions** (#1 most-reacted message of 2026) — the perfect wholesome emotional climax for the end of the slideshow.
14. **#48 — Interactive Quiz: "Ke Bolse Eta?" ("Who Said This?"):** Players guess who dropped gems like `"verilog ki sheta janina kintu log ke khabe sheta jani (ami)"` or `"পড়াশোনা is অভিশাপ"` at 5:27 AM. Huge replay value.
15. **#46 — Personal "Sec A ID Card" Wrapped:** Every classmate enters their roll number and gets a shareable story card with their rank, signature emoji, chat archetype, #1 fan, banger quote, and Bangla-vs-Banglish meter.

---

## Section 1: Leaderboards & Awards (23 Ideas)

### 1. Chat Monarch / *Kothar Jhor*
- **Description:** The undisputed vocal cords of RUET CSE 23 (Sec A) — most non-admin messages sent in 2026.
- **How to compute (SQL):**
  ```sql
  SELECT COALESCE(NULLIF(mb.nickname,''), mb.name) AS who, COUNT(*) AS msgs
  FROM messages m JOIN members mb ON mb.contact_id = m.sender_id
  WHERE NOT COALESCE(m.is_admin_message, false)
  GROUP BY 1 ORDER BY msgs DESC LIMIT 3;
  ```
- **Computed Top 3:**
  1. **Brinto \*\-\* {2303026}** — **786** msgs (also #1 in distinct active days: **160 days**)
  2. **Kaif (2303015)** — **690** msgs (131 active days)
  3. **NEON (2303034)** — **674** msgs (144 active days)
  - *Note:* Merging Farhan's two accounts gives him **321** msgs (#6 overall, just behind `[CR] Raja ~ 57` 367, `Di Pro` 355, `[CR] Moon` 340).
  - *Evidence:* `mid.$gACEpeaNbyYOhpv7zd2bdbmm59rAu` (Brinto joking on Jan 1 about unsending his 10,500 messages from last year!), `mid.$gACEpeaNbyYOhptm7p2bdZR1u5H9I` (Kaif's first message of 2026 at `00:03`).
- **Fun / Risk:** **Zero risk.** Classic anchor leaderboard; Brinto literally joked on Jan 1 about talking too much.

### 2. The Infinity Hearts / *Nijer Color-er Heart*
- **Description:** Members who single-handedly monopolized one custom reaction emoji so hard you know who reacted without even tapping.
- **How to compute (SQL):**
  ```sql
  WITH tot AS (SELECT reaction, COUNT(*) AS total FROM reactions GROUP BY 1)
  SELECT r.reaction, COALESCE(NULLIF(mb.nickname,''), mb.name) AS who,
         COUNT(*) AS cnt, t.total, ROUND(100.0 * COUNT(*) / t.total, 1) AS share_pct
  FROM reactions r JOIN members mb ON mb.contact_id = r.actor_id JOIN tot t USING (reaction)
  WHERE r.reaction IN ('💚','🖤','💜','😹','🤍','💙','👑')
  GROUP BY 1, 2, 4 ORDER BY r.reaction, cnt DESC;
  ```
- **Computed Council (Top Owners):**
  - `💚` **Green Heart:** **Riyad [2303040]** — **181 / 191 (94.8%!)**
  - `😹` **Cat Laugh:** **Mom (2303008)** — **62 / 69 (89.9%!)**
  - `🖤` **Black Heart:** **[CR] Raja ~ 57** — **57 / 64 (89.1%!)**
  - `💜` **Purple Heart:** **Shihab(2303060)** — **20 / 24 (83.3%!)**
  - `🤍` **White Heart:** **Kaif (2303015)** — **145 / 245 (59.2%!)** (and only **1** `❤` all year!)
  - `💙` **Blue Heart Duo:** **Mom (2303008)** (**70**) + **[CR] Moon [ 2303001]** (**61**) = **131 / 137 (95.6%!)**
  - `👑` **Crown Giver:** **Riyad [2303040]** (**17 / 42**), **Palash-13** (**11**), **Injamul ~ 43** (**10**)
  - *Evidence:* `mid.$gACEpeaNbyYOld7G-9WfRmxx9wUUg` (all colored hearts assembled on Raja's feast post), `mid.$gACEpeaNbyYOltcAi4WfhHraeHfhY` (Maisum's tribute).
- **Fun / Risk:** **Zero risk, maximum delight.** Everyone loves seeing their unconscious texting fingerprint exposed.

### 3. Certified Stand-Up Comedian / *Sec A-r Hashir Machine*
- **Description:** Most laugh reactions (`😆` + `😹`) received across the entire year.
- **How to compute (SQL):**
  ```sql
  SELECT COALESCE(NULLIF(mb.nickname,''), mb.name) AS who,
         COUNT(*) AS laughs_received, COUNT(DISTINCT m.message_id) AS funny_msgs
  FROM messages m JOIN reactions r ON r.message_id = m.message_id AND r.reaction IN ('😆','😹')
  JOIN members mb ON mb.contact_id = m.sender_id
  GROUP BY 1 ORDER BY laughs_received DESC LIMIT 3;
  ```
- **Computed Top 3:**
  1. **NEON (2303034)** — **440** laughs across 111 messages (more than 2× second place!)
  2. **Siam (2303016)** — **212** laughs across 46 messages
  3. **Brinto \*\-\* {2303026}** — **160** laughs across 65 messages
  - *Evidence:* `mid.$gACEpeaNbyYOl8fnh3mfwLSPs25eH` (NEON, 16 `😆`), `mid.$gACEpeaNbyYOnLmc_mGg_SHysFnQu` (NEON, 16 `😆`/`😹`), `mid.$gACEpeaNbyYOijcOYCGcXH5OmbLez` (Siam's Feb 14 bit).
- **Fun / Risk:** **Zero risk.** Pure ego boost.

### 4. Reaction Sniper / *Kom Kotha, Beshi Aagun* (Banger Ratio)
- **Description:** Highest average reactions received per message (minimum 20 non-unsent messages) — quality over quantity.
- **How to compute (SQL):**
  ```sql
  WITH mc AS (
    SELECT sender_id, COUNT(*) AS msgs FROM messages
    WHERE NOT COALESCE(is_admin_message,false) AND NOT COALESCE(is_unsent,false)
    GROUP BY 1 HAVING COUNT(*) >= 20
  ), rc AS (
    SELECT m.sender_id, COUNT(r.actor_id) AS reacts
    FROM messages m JOIN reactions r ON r.message_id = m.message_id GROUP BY 1
  )
  SELECT COALESCE(NULLIF(mb.nickname,''), mb.name) AS who, mc.msgs, COALESCE(rc.reacts,0) AS reacts,
         ROUND(COALESCE(rc.reacts,0)::numeric / mc.msgs, 2) AS ratio
  FROM mc LEFT JOIN rc USING (sender_id) JOIN members mb ON mb.contact_id = mc.sender_id
  ORDER BY ratio DESC LIMIT 3;
  ```
- **Computed Top 3:**
  1. **Rayan (2303042)** — **3.52** reacts/msg (74 reacts on 21 msgs — *note: inflated by 17 😢 on a leg-fracture msg; without that, 2.85*)
  2. **Arafat (2303038)** — **2.52** reacts/msg (83 reacts on 33 msgs)
  3. **Injamul ~ 43** — **2.35** reacts/msg (162 reacts on 69 msgs) — followed closely by **Omi -- 2303027** (**2.19**) and **Raiyan [2303024]** (**2.15**).
  - *Evidence:* `mid.$gACEpeaNbyYOirQUKqGce7-wHzy-6` (Rayan's 23-react study solution photo), `mid.$gACEpeaNbyYOoVDs2BWiIvXop3mYL` (Injamul's 16-react Lecture Vault drop).
- **Fun / Risk:** **Low–Medium risk.** If using Rayan #1, showcase her 23-react study-solution message (`mid.$gACEpeaNbyYOirQUKqGce7-wHzy-6`), **never** the leg-fracture message. If filtering out `😢` reactions, Injamul & Raiyan rise cleanly.

### 5. Chief Hype Man / *Reaction-er Dada*
- **Description:** Most total reactions given to classmates' messages — the backbone of group morale.
- **How to compute (SQL):**
  ```sql
  SELECT COALESCE(NULLIF(mb.nickname,''), mb.name) AS who, COUNT(*) AS given
  FROM reactions r JOIN members mb ON mb.contact_id = r.actor_id
  GROUP BY 1 ORDER BY given DESC LIMIT 3;
  ```
- **Computed Top 3:**
  1. **Palash-13** — **566** reactions given (265 `❤`, 171 `😆`)
  2. **Riyad [2303040]** — **496** reactions given (181 `💚`, 97 `😆`, 43 `2️⃣–5️⃣`)
  3. **Utsho [2303048]** — **366** reactions given (142 `😆`, 138 `❤`)
  - *Evidence:* Palash alone accounts for **9.2%** of every reaction ever tapped in Sec A!
- **Fun / Risk:** **Zero risk.** Super wholesome award.

### 6. Silent Supporter / *Chupchap Bhalobasha*
- **Description:** Highest ratio of reactions given to messages sent (minimum 50 reactions given) — rarely types, always watching and hyping.
- **How to compute (SQL):**
  ```sql
  WITH rg AS (SELECT actor_id, COUNT(*) AS given FROM reactions GROUP BY 1 HAVING COUNT(*) >= 50),
       ms AS (SELECT sender_id, COUNT(*) AS msgs FROM messages WHERE NOT COALESCE(is_admin_message,false) GROUP BY 1)
  SELECT COALESCE(NULLIF(mb.nickname,''), mb.name) AS who, rg.given, COALESCE(ms.msgs,0) AS msgs,
         ROUND(rg.given::numeric / GREATEST(COALESCE(ms.msgs,0), 1), 2) AS ratio
  FROM rg LEFT JOIN ms ON ms.sender_id = rg.actor_id JOIN members mb ON mb.contact_id = rg.actor_id
  ORDER BY ratio DESC LIMIT 3;
  ```
- **Computed Top 3:**
  1. **Mom (2303008)** — **18.0×** (198 reactions given vs only 11 messages!)
  2. **Tasin(2303019)** — **13.5×** (216 reactions vs 16 messages!)
  3. **Utsho [2303048]** — **10.76×** (366 reactions vs 34 messages!) — #4 **Dipannita Biswas-2303030** (**9.23×**, 120 reacts / 13 msgs).
  - *Evidence:* Mom's 62 `😹` + 70 `💙` signatures across the year despite only 11 messages.
- **Fun / Risk:** **Zero risk.** Great way to celebrate quieter classmates so Wrapped isn't only about the top 5 talkers!

### 7. Fastest Thumb in RUET / *Lightning Reactor*
- **Description:** Lowest median delay between a message being sent and them reacting to it (minimum 30 reactions).
- **How to compute (SQL):**
  ```sql
  SELECT COALESCE(NULLIF(mb.nickname,''), mb.name) AS who, COUNT(*) AS n,
         ROUND((PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY (r.ts_ms - m.ts_ms)/1000.0))::numeric, 1) AS median_sec,
         ROUND((PERCENTILE_CONT(0.1) WITHIN GROUP (ORDER BY (r.ts_ms - m.ts_ms)/1000.0))::numeric, 1) AS p10_sec
  FROM reactions r JOIN messages m ON m.message_id = r.message_id JOIN members mb ON mb.contact_id = r.actor_id
  WHERE r.ts_ms >= m.ts_ms GROUP BY 1 HAVING COUNT(*) >= 30 ORDER BY median_sec ASC LIMIT 3;
  ```
- **Computed Top 3:**
  1. **Utsho [2303048]** — **18.1s median** (top 10% under **5.6s** across 366 reactions!)
  2. **Raisa-2303053** — **25.4s median** (top 10% under **8.3s** across 214 reactions)
  3. **Ishtiaque [ 2303023 ]** — **30.0s median** (top 10% under **7.2s** across 110 reactions)
  - *Evidence:* Utsho reacting to virtually every Feb 14 & Apr 17 joke within seconds while sending almost zero messages.
- **Fun / Risk:** **Zero risk.** Hilarious affectionate roast ("permanently camped in the chat").

### 8. Internet Explorer Award / *Poroshu-er React* (Late to the Party)
- **Description:** Highest median reaction delay (minimum 30 reactions) — catches up on the group chat 45 minutes later when everyone else has moved on.
- **How to compute (SQL):** Same query as #7 with `ORDER BY median_sec DESC LIMIT 3` (divide by `60000.0` for minutes).
- **Computed Top 3:**
  1. **Aabir <2303004>** — **47.7 min median** (184 reactions)
  2. **Dipannita Biswas-2303030** — **36.8 min median** (120 reactions)
  3. **Injamul ~ 43** — **21.4 min median** (297 reactions)
- **Fun / Risk:** **Zero risk.** Playful, relatable ("has a life outside Messenger" angle).

### 9. The Unofficial CR / *Badge Chara CR* (Civilian `@everyone` Abuser)
- **Description:** Non-CR classmates who pinged `@everyone` the most (plus an official CR tally for contrast: Brinto 116, Raja 84, Moon 19 — 331 total `@everyone` pings in 2026!).
- **How to compute (SQL):**
  ```sql
  SELECT COALESCE(NULLIF(mb.nickname,''), mb.name) AS who, COUNT(*) AS pings
  FROM messages m JOIN members mb ON mb.contact_id = m.sender_id
  WHERE NOT COALESCE(m.is_admin_message,false) AND m.text ILIKE '%@everyone%'
    AND mb.nickname NOT IN ('Brinto *-*  {2303026}', '[CR] Raja ~ 57', '[CR] Moon [ 2303001]')
  GROUP BY 1 ORDER BY pings DESC LIMIT 3;
  ```
- **Computed Top 3 (Civilians):**
  1. **Kaif (2303015)** — **18** pings
  2. **Sanchita 2303010** — **17** pings
  3. **Siam (2303016)** — **10** pings (followed by **Shahrima** & **Zidan** tied at **9**)
  - *Evidence:* `mid.$gACEpeaNbyYOn9uCgEmhxZtXP8eJo` (Kaif: `"Muri party kormochuri @everyone"`), `mid.$gACEpeaNbyYOoctnk9WiQZScPdRbu` (Sanchita: `"Kalke ki 10:50 e uthso sir er class ache? @everyone"`).
- **Fun / Risk:** **Zero risk.** Huge laugh — especially Kaif calling `@everyone` for a muri party.

### 10. The Bump King / *Bump-er Badshah*
- **Description:** Most times hitting Messenger's "Bump" feature to resurface a buried message (45 total bumps all year).
- **How to compute (SQL):**
  ```sql
  SELECT COALESCE(NULLIF(mb.nickname,''), mb.name) AS who, COUNT(*) AS bumps
  FROM messages m JOIN members mb ON mb.contact_id = m.sender_id
  WHERE m.text ~ 'bumped .+\''s message$'
  GROUP BY 1 ORDER BY bumps DESC LIMIT 3;
  ```
- **Computed Top 3:**
  1. **Di Pro (2303012)** — **24** bumps (**53.3%** of all bumps in the entire group!)
  2. **Brinto \*\-\* {2303026}** — **6** bumps
  3. **Fahim (2303055)** — **4** bumps
  - *Evidence:* `mid.$gACEpeaNbyYOj0QC22Wdn7trDLKF5` (Di Pro bumping NEON's Lost Phone joke), `mid.$gACEpeaNbyYOltcC6tWfhHtzT-orz` (Di Pro bumping Maisum's Student of the Year post within 60 seconds).
- **Fun / Risk:** **Zero risk.** One of the funniest hyper-specific stats in the dataset.

### 11. The Evidence Destroyer / *Unsend Ninja*
- **Description:** Most messages unsent before the rest of the section could read them (260 unsent messages total).
- **How to compute (SQL):**
  ```sql
  SELECT COALESCE(NULLIF(mb.nickname,''), mb.name) AS who, COUNT(*) AS unsent_cnt,
         ROUND(100.0 * COUNT(*) / NULLIF((SELECT COUNT(*) FROM messages m2 WHERE m2.sender_id = mb.contact_id AND NOT COALESCE(m2.is_admin_message,false)),0), 1) AS unsent_pct
  FROM messages m JOIN members mb ON mb.contact_id = m.sender_id
  WHERE COALESCE(m.is_unsent, false)
  GROUP BY mb.contact_id, 1 ORDER BY unsent_cnt DESC LIMIT 3;
  ```
- **Computed Top 3:**
  1. **Arafat [2303009]** — **73** unsent (**28.3%** of all his messages!)
  2. **Moshiur_(2303014)** — **28** unsent (**21.9%**)
  3. **Riyad [2303040]** — **24** unsent (**14.7%**)
  - *Evidence:* `is_unsent = true` rows; e.g., Arafat's burst deletions across Jan–Mar and Nov.
- **Fun / Risk:** **Low–Medium risk.** Keep the caption strictly playful ("Types fast, regrets faster / FBI-level opsec"). Don't speculate about *what* was unsent.

### 12. The Revisionist / *Edit-er Raja*
- **Description:** Most message edits recorded in the `edits` table (152 edit rows total) — can't hit send without fixing a typo or adding a disclaimer.
- **How to compute (SQL):**
  ```sql
  SELECT COALESCE(NULLIF(mb.nickname,''), mb.name) AS who,
         COUNT(*) FILTER (WHERE COALESCE(m.edit_count,0) > 0) AS edited_msgs,
         SUM(m.edit_count) AS total_edits
  FROM messages m JOIN members mb ON mb.contact_id = m.sender_id
  GROUP BY 1 HAVING SUM(COALESCE(m.edit_count,0)) > 0
  ORDER BY total_edits DESC LIMIT 3;
  ```
- **Computed Top 3:**
  1. **Moshiur_(2303014)** — **17** edits (across 16 msgs)
  2. **[CR] Moon [ 2303001]** — **12** edits (across 11 msgs)
  3. **NEON (2303034)** & **Riyad [2303040]** — tied at **11** edits each
  - *Evidence:* `mid.$gACEpeaNbyYOnzYqgwGhnEVXvus6f` (Moshiur editing in `".. i am not sure about that"` after stating what Sir said!), `mid.$gACEpeaNbyYOn1yUTkGhpd_GO5zRx` (Moon fixing `"হিদাবে"` → `"হিসাবে"`).
- **Fun / Risk:** **Zero risk.** Showing the benign typo/CYA edits makes it hilarious.

### 13. Motion Seconded Champion / *"2️⃣" Bolte Ostad*
- **Description:** Most `2️⃣` / `3️⃣` / `4️⃣` / `5️⃣` reactions used to cosign someone else's rant, CT-cancel proposal, or syllabus complaint.
- **How to compute (SQL):**
  ```sql
  SELECT COALESCE(NULLIF(mb.nickname,''), mb.name) AS who, COUNT(*) AS seconded
  FROM reactions r JOIN members mb ON mb.contact_id = r.actor_id
  WHERE r.reaction IN ('2️⃣','3️⃣','4️⃣','5️⃣','2⃣','3⃣')
  GROUP BY 1 ORDER BY seconded DESC LIMIT 3;
  ```
- **Computed Top 3:**
  1. **Riyad [2303040]** — **43** times
  2. **Utsho [2303048]** — **29** times
  3. **Maisum(2303007)** — **26** times (followed by **Mahin** 22, **Palash** 16)
  - *Bonus text-only `"2"`/`"3"` cosigners:* **Raisa-2303053** (7) & **Di Pro (2303012)** (7), **Mariya** & **Brinto** (6 each).
  - *Evidence:* `mid.$gACEpeaNbyYOnJN4HhGg85i-zxatU` (Raisa pitching a 5th CT with `2️⃣`), `mid.$gACEpeaNbyYOnKNP5hGg946uwg63Y` (Sarour: `"lab test e bad de .. 🙂"` getting double `2️⃣`).
- **Fun / Risk:** **Zero risk.** Ultra-authentic RUET Messenger culture!

### 14. Night Owl / *Raat-er Pecha*
- **Description:** Most messages sent between `00:00` and `04:59` Asia/Dhaka — surviving on midnight exam panic and hall-room adda.
- **How to compute (SQL):**
  ```sql
  SELECT COALESCE(NULLIF(mb.nickname,''), mb.name) AS who, COUNT(*) AS night_msgs
  FROM messages m JOIN members mb ON mb.contact_id = m.sender_id
  WHERE NOT COALESCE(m.is_admin_message,false)
    AND EXTRACT(HOUR FROM m.ts AT TIME ZONE 'Asia/Dhaka') BETWEEN 0 AND 4
  GROUP BY 1 ORDER BY night_msgs DESC LIMIT 3;
  ```
- **Computed Top 3:**
  1. **NEON (2303034)** — **65** night msgs (9.6% of his total)
  2. **Brinto \*\-\* {2303026}** — **60** night msgs (7.6%)
  3. **Kaif (2303015)** — **50** night msgs (7.2%)
  - *Deepest 4 AM honor:* **Di Pro (2303012)** sending `"Eigen vector eigen value r linear something lekhsilo board e"` at **4:47 AM** (`mid.$gACEpeaNbyYOjr_-q5WdfrphQgIqH`), and **NEON** at **3:09 AM** (`mid.$gACEpeaNbyYOlWxYZ02fKdDRIgr5x`: `"রাজা ভাই দুইটা স্লাইড দিছিলো আত্মা কেপে উঠছিলো"`).
- **Fun / Risk:** **Zero risk.** Classic Wrapped favorite.

### 15. Early Bird / *Shokal 8-tar Guard*
- **Description:** Most messages sent between `05:00` and `08:59` Asia/Dhaka — confirming room numbers and whether Sir actually showed up for 8:00 AM class.
- **How to compute (SQL):** Same as #14 with `BETWEEN 5 AND 8`.
- **Computed Top 3:**
  1. **Brinto \*\-\* {2303026}** — **26** morning msgs
  2. **Di Pro (2303012)** — **12** morning msgs
  3. **NEON (2303034)** — **11** morning msgs (followed by **[CR] Raja ~ 57** with **10**)
  - *Evidence:* `mid.$gACEpeaNbyYOht-ZmyGbhqElLlW_s` (Brinto 07:31: `"DLD Class যথাসময়ে হবে"`), `mid.$gACEpeaNbyYOiJB4ojWb8tjhNYaHE` (Di Pro 07:50: `"Kon room?"`), `mid.$gACEpeaNbyYOi0rMqImcoW3bUGs75` (Arafat 05:27 Sehri philosophy: `"পড়াশোনা is অভিশাপ"`).
- **Fun / Risk:** **Zero risk.**

### 16. The Messenger of Doom / *Dukkhito Khoborer Bahok*
- **Description:** Most `😢` / `😭` reactions received — not because they're sad, but because every time they type, a CT, lab quiz, or 8 AM class is confirmed.
- **How to compute (SQL):**
  ```sql
  SELECT COALESCE(NULLIF(mb.nickname,''), mb.name) AS who, COUNT(*) AS sads_received
  FROM messages m JOIN reactions r ON r.message_id = m.message_id AND r.reaction IN ('😢','😭')
  JOIN members mb ON mb.contact_id = m.sender_id
  GROUP BY 1 ORDER BY sads_received DESC LIMIT 3;
  ```
- **Computed Top 3:**
  1. **[CR] Raja ~ 57** — **98** sad reactions across 54 msgs
  2. **Brinto \*\-\* {2303026}** — **86** sad reactions across 53 msgs
  3. **Siam (2303016)** — **77** sad reactions across 25 msgs (mostly from his dramatic Feb 14 "Ignore koro kno" skit!)
  - *Evidence:* `mid.$gACEpeaNbyYOnJMR6HGg838tUCH0m` (Raja quiz update), `mid.$gACEpeaNbyYOijcXBEGcXIB3aK__d` (Siam: `"Ignore koro kno"`, 8 `😢`).
- **Fun / Risk:** **Low risk.** Filter out genuinely sad/medical messages (e.g. Rayan's fracture, blood calls) from the evidence snippets so it stays 100% about CR bad-news announcements and comedic drama.

### 17. Top Larper / *Chapa-r Badshah*
- **Description:** Most exaggerated claims, fake academic confidence, flexing, or "main character" energy (`larp = 1`).
- **How to compute (needs full labels):** Join `data/analysis/labels/chunk_*.jsonl` with `timeline.jsonl` on `id`; rank by `COUNT(*) FILTER (WHERE larp = 1 OR kind = 'brag_larp')` per canonical member.
- **Partial-Label Sneak Peek (1,560 labeled so far — *needs full labels*):**
  1. **NEON (2303034)** — 4 (`mid.$gACEpeaNbyYOkTo-guWeHUpZnc9uB`: `"verilog ki sheta janina kintu log ke khabe sheta jani (ami)"`)
  2. **Brinto \*\-\* {2303026}** — 3 (`mid.$gACEpeaNbyYOhpv7zd2bdbmm59rAu`: `"আমার দেয়া ১০৫০০ টা মেসেজ আমি আনসেন্ট করে দিচ্ছি😭"`)
  3. **Arafat [2303009]** — 2 (`mid.$gACEpeaNbyYOiLBYUs2b-tDL02_bu`: `"কাল সকাল থেকে পড়া শুরু করব, সিটি ২০ তুলে সবাইকে দেখিয়ে দিব, আমিও পারি"`)
- **Fun / Risk:** **Low risk.** Double-check top larp quotes manually so none mock actual exam failure; self-deprecating "I'll get 20/20 tomorrow" larp is peak comedy.

### 18. Top Helper & Academic Savior / *Sec A-r Lifesaver*
- **Description:** Most helpful answers, syllabus clarifications, notes, and resource drops (`helpful = 1` + Drive/GitHub/PDF links).
- **How to compute (needs full labels + SQL):** Rank by `SUM(helpful)` from `data/analysis/labels/chunk_*.jsonl` (offer a separate **"Non-CR Helper"** podium so non-CR heroes shine alongside Brinto and Raja!). Supplement with SQL study-link count (`text ~* '(drive\.google|docs\.google|github\.com|\.pdf)'`).
- **Partial-Label Sneak Peek (*needs full labels*) + Study Links:**
  - *Partial `helpful=1` leaders:* **Brinto** (80), **[CR] Raja ~ 57** (42), **Di Pro (2303012)** (36 — #1 Non-CR Helper!), **Kaif** (23).
  - *Verified study-link / resource heroes:* **[CR] Raja ~ 57** (16 links, 3 Drive/GitHub), **NEON** (5 links, 2 Drive/GitHub), **Injamul ~ 43** (`mid.$gACEpeaNbyYOoVDs2BWiIvXop3mYL`: built & dropped the `lecture-vault-3-1` GitHub repo of daily transcribed class recordings — 16 reacts!), **Rayan (2303042)** (`mid.$gACEpeaNbyYOirQUKqGce7-wHzy-6`, 23-react handwritten solution!).
- **Fun / Risk:** **Zero risk.** Pure appreciation award.

### 19. Most Savage Roaster / *Jhal-er Dukan*
- **Description:** Highest cumulative `savage` score across the year — sharpest comebacks and friendly burns.
- **How to compute (needs full labels):** Sum `savage` (0–2) and count `savage = 2` / `kind = 'roast'` from `data/analysis/labels/chunk_*.jsonl`.
- **Partial-Label Sneak Peek (*needs full labels*):**
  - Early `savage=2` leaders: **Brinto** (`mid.$gACEpeaNbyYOhpvpvtWbdbUjBDVlK`: `"গ্রুপে হ্যাপি নিউ ইয়ার বলা বান্দা গুলো বাদে সবার সংসার আছে🙂💔"`), **Raisa-2303053**, **Mahin (2303035)**, **NEON**, **Fahim (2303055)** (`mid.$gACEpeaNbyYOj14N7n2dpj4xriq_I`: `"Ghumonto CR"`).
- **Fun / Risk:** **Medium risk!** Always hand-curate the displayed sample roasts to exclude profanity/harsh attacks on teachers or genuinely sensitive jabs (e.g. skip Raisa's `"dept ekta bom marlei hoito"` hyperbole so it can't be misread out of context).

### 20. Proxy Lord & CT Boycott General / *Proxy-r Raja & Boycott Commander*
- **Description:** Dual campus-survival honor: (a) Most CT/boycott/reschedule/5th-CT activism messages, and (b) The chat-canonized **Proxy Lord** from April 17.
- **How to compute (SQL / regex):**
  ```sql
  SELECT COALESCE(NULLIF(mb.nickname,''), mb.name) AS who, COUNT(*) AS ct_panic_msgs
  FROM messages m JOIN members mb ON mb.contact_id = m.sender_id
  WHERE NOT COALESCE(m.is_admin_message,false) AND NOT COALESCE(m.is_unsent,false)
    AND m.text ~* '(\m(ct|boycott|cancel|reschedule|pichano|5th ct|postpone)\M|সিটি|বয়কট|বয়কট|পিছা|ক্যান্সেল)'
  GROUP BY 1 ORDER BY ct_panic_msgs DESC LIMIT 5;
  ```
- **Computed Top 3 (CT/Cancel/Boycott chatter — 416 total msgs):**
  1. **Brinto \*\-\* {2303026}** — **46** msgs (`mid.$gACEpeaNbyYOl37qIUWfrnU9EuZ8e`: `"Jahh cancel koire dilam Assembly ct☹️ @everyone"`)
  2. **[CR] Moon [ 2303001]** — **37** msgs (`mid.$gACEpeaNbyYOiCEWf42b1wBWC6cR8`: `"কারো সিটি দেওয়ার ইচ্ছা আছে?"`)
  3. **Kaif (2303015)** — **29** msgs (`mid.$gACEpeaNbyYOiDR3v22b29ijbIcGl`: `"Section C te 90% vote for na Section te 100% chai amra @everyone"`)
  - **Special Jury Award — Proxy Lord:** **Di Pro (2303012)** (canonized by Kaif in `mid.$gACEpeaNbyYOjzaFj8mdnFwXLhLXy`: *"Same class a akai 3 ta diye dise nijer ta soho 4 ta"*), plus **Palash-13, Utsho, Omi** (shouted out by Siam in `mid.$gACEpeaNbyYOjzaAJb2dnFq_NRBcx`).
- **Fun / Risk:** **Medium risk if the site is public!** Keep the site password-protected / Sec-A-only so faculty never stumble onto a "Best Proxy Award" leaderboard with roll numbers attached!

### 21. Bangla Script Purist vs. Banglish Loyalist / *Avro Warrior vs. Roman-Lipi Gang*
- **Description:** Highest and lowest percentage of messages containing Bangla Unicode (`[\u0980-\u09FF]`), minimum 30 text messages.
- **How to compute (SQL):**
  ```sql
  SELECT COALESCE(NULLIF(mb.nickname,''), mb.name) AS who, COUNT(*) AS msgs,
         ROUND(100.0 * COUNT(*) FILTER (WHERE m.text ~ '[\u0980-\u09FF]') / COUNT(*), 1) AS bangla_pct
  FROM messages m JOIN members mb ON mb.contact_id = m.sender_id
  WHERE NOT COALESCE(m.is_admin_message,false) AND NOT COALESCE(m.is_unsent,false) AND m.text IS NOT NULL
  GROUP BY 1 HAVING COUNT(*) >= 30 ORDER BY bangla_pct DESC;
  ```
- **Computed Top 3 (Bangla Purists):**
  1. **Mahin (2303035)** — **90.7%** Bangla script (146/161 msgs)
  2. **Arafat [2303009]** — **85.8%** (151/176)
  3. **Ishtiaque [ 2303023 ]** — **79.0%** (49/62) — #4 **Maisum** (76.6%), #5 **Riyad** (74.6%)
- **Computed 0.0% Bangla Club (Never touched Avro once all year!):**
  - **Shihab(2303060)** (0/122!), **Aabir <2303004>** (0/94!), **Shahrima (2303029)** (0/86!), **Fahim (2303055)** (0/81!), **Sanchita 2303010** (0/69!).
- **Fun / Risk:** **Zero risk.** Surprisingly fun linguistic split that classmates never notice until you show the numbers.

### 22. The Essayist vs. The One-Word Minimalist / *Thesis Writer vs. "Hae/Na" Legend*
- **Description:** Highest vs. lowest average message length in characters (min 30 text messages, excluding bumps).
- **How to compute (SQL):**
  ```sql
  SELECT COALESCE(NULLIF(mb.nickname,''), mb.name) AS who, COUNT(*) AS msgs,
         ROUND(AVG(LENGTH(m.text)), 1) AS avg_chars
  FROM messages m JOIN members mb ON mb.contact_id = m.sender_id
  WHERE NOT COALESCE(m.is_admin_message,false) AND NOT COALESCE(m.is_unsent,false)
    AND NULLIF(m.text,'') IS NOT NULL AND m.text !~ 'bumped .+\''s message$'
  GROUP BY 1 HAVING COUNT(*) >= 30 ORDER BY avg_chars DESC; -- ASC for Minimalist
  ```
- **Computed Top 3 Essayists:**
  1. **Injamul ~ 43** — **96.4** chars/msg (max 1,567)
  2. **Raiyan [2303024]** — **93.4** chars/msg (max 831)
  3. **[CR] Moon [ 2303001]** — **91.5** chars/msg (max 6,067)
- **Computed Top 3 Minimalists:**
  1. **Utsho [2303048]** — **13.2** chars/msg (31 msgs)
  2. **Syma (2303054)** — **20.8** chars/msg (31 msgs)
  3. **Di Pro (2303012)** — **21.5** chars/msg (across **320** text msgs — the king of `"Hae"`, `"Nah"`, `"2"`, `"Klk"`!)
  - *Evidence:* `mid.$gACEpeaNbyYOoKOHCG2h95x4tTNhr` (Di Pro: `"Klk"`), `mid.$gACEpeaNbyYOkT6iOJmeHmNFNU6z0` (Di Pro at 4:51 AM: `"Nah"`).
- **Fun / Risk:** **Zero risk.** Great side-by-side comparison card.

### 23. The Multi-Account Hopper & True Ghosts / *New ID Who Dis? & Adrishyo Manush*
- **Description:** (a) Most Facebook accounts used in one section chat in 2026, and (b) True Ghosts who observed all 6,945 messages in near-total silence (after filtering dormant alt accounts!).
- **How to compute (SQL):** Group `members` by extracted roll number for multi-account count; for Ghosts, select real active members with `msgs <= 2` who still reacted or voted in polls.
- **Computed Results:**
  - **Multi-Account Hopper:** **Shoishob Islam Sojib (2303039)** (**3 accounts!** 17 + 12 + 11 = 40 msgs), **Farhan (2303011)** (**2 accounts**, 183 + 138 = 321 msgs, switched Aug 12 via `mid.$gACEpeaNbyYOmI0mlaGf8gRc-xUfW`).
  - **True Ghosts (0 msgs, still reacted/voted!):** **Digonto 2303032** (0 msgs, 7 reacts + voted in Jan 20 poll), **Mursona(2303031)** (0 msgs, 3 reacts + voted), **Maraj [2303041]** (0 msgs, 1 react), **Asim(2303059)** (0 msgs, 0 reacts), **Maliha [2303017]** (1 msg, 3 reacts).
- **Fun / Risk:** **Low–Medium risk.** Keep Ghosts affectionate ("Peaceful Observers / Protecting Their Peace"), never shaming — and definitely filter out dead alt accounts (`Tom Holland / Ishti`, `Facebook user`) so nobody gets mislabeled!

*(Bonus micro-awards worth tucking into a "Quick Trophies" carousel: **Longest Daily Streak** — `[CR] Raja ~ 57` 13 straight days Apr 16–28, `Brinto` 11 days, `NEON` 8 days; **Longest Monologue** — `Brinto` 9 msgs in a row `mid.$gACEpeaNbyYOiM972yGcApmtC9PcJ`, `NEON` 8 msgs twice `mid.$gACEpeaNbyYOmh_I7gmgVqzvYVW-9`, `Rayan` 7 msgs; **Media/Meme Dealer** — `NEON` 84 media msgs / 66 photos, `Raja` 47, `Arafat [2303009]` 44; **Conversation Starter after ≥6h silence** — `Farhan (2303011)` 44 combined [25+19], `[CR] Raja ~ 57` 40, `Brinto` 27; **Self-Reaction Hall of Shame** — literally only 2 all year, BOTH CRs: `Raja` `👍` on `"Ok bell man?"` `mid.$gACEpeaNbyYOnKMdHdmg94H6zWiqq` and `Brinto` `💜` on `"Sobar inbox e diye disi pera nai"` `mid.$gACEpeaNbyYOj2so6hmdqYTuqzcMM`!)*

---

## Section 2: Iconic Moments to Replay (10 Ideas)

### 24. The Great CT Boycott Uprising (`2026-01-20`)
- **Banglish alt:** *20 January-er CT Biplob*
- **Description:** The single busiest day of 2026 — **481 total messages (423 user msgs + 58 poll votes)** from **32 classmates** debating whether to boycott the next day's CT, complete with patriotic speeches, memes, and cold feet.
- **How to compute:** Top day by `COUNT(*)` in `messages`; replay the 18:34–21:15 burst.
- **Evidence Message IDs:**
  - `mid.$gACEpeaNbyYOiDKtQR2b22YCf9hQB` (18:34 — NEON opens fire: `"tora ki ct dibi?"`)
  - `mid.$gACEpeaNbyYOiDLTCOmb22-A3-d3R` (18:44 — Arafat: `"এমনেও দিবনা, ওমনেও দিবনা"`)
  - `mid.$gACEpeaNbyYOiDRZ5fWb29EwppskH` (20:31 — Ishtiaque: `"কালকে যারা সিটি দিতে যাবি, ওরা জাতির শত্রু, ব্যাচের শত্রু, সেকশনের শত্রু ✊"`, 6 reacts)
  - `mid.$gACEpeaNbyYOiDSp3-Gb2-UtZAuiM` (20:53 — Riyad plays the lone voice of reason, 11 reacts)
  - `mid.$gACEpeaNbyYOiDTP7imb2-6vO3xCs` (21:03 — Saikot roasts him: `"sobaire pore khusi koris age na vote ta diye amader khusi kor"`)
  - `mid.$gACEpeaNbyYOiDTiTs2b2_NSnmlQL` (21:08 — Arafat: `"দেখা গেলো সিটি বয়কটের খুশিতে,, হেড স্যার আমাদের ১ বছরের জন্য বয়কট করল"`, 11 reacts)
- **Fun / Risk:** **Low risk** if you blur/omit the specific teacher names mentioned in two of the replies (`sohiduzzaman sir` / `sakib sir`). Keep the focus on the student comedy & unity!

### 25. The Valentine's Day Love Triangle & 60-Second Rage-Quit (`2026-02-14`)
- **Banglish alt:** *14 February-er Natok*
- **Description:** On the 2nd busiest day of the year (**173 messages**), Siam started texting Arafat `[2303009]` like a clingy girlfriend, NEON acted jealous, **left the group at `20:23`**, and Akash dragged him straight back in the **same minute**.
- **How to compute:** Filter `timeline.jsonl` for `2026-02-14 20:09`–`20:24` + admin events `left the group` / `added`.
- **Evidence Message IDs:**
  - `mid.$gACEpeaNbyYOijcOYCGcXH5OmbLez` (20:11 — Siam: `"@A Failure message dekhte deri koro kno, kar sathe chat koro"`, 9 reacts)
  - `mid.$gACEpeaNbyYOijccayWcXIHOp_HQq` (20:15 — Arafat: `"সত্যি করে বলতো সিয়াম আজ কি তোর GF ছাইড়া চলে গেছে?"`, 9 `😆`)
  - `mid.$gACEpeaNbyYOijcdMGWcXIIC-EPsh` (20:15 — NEON: `"arafat siam tomar sathe ebhabe kotha boltese keno"`)
  - `mid.$gACEpeaNbyYOijcin2GcXINfdqL6E` (20:17 — NEON: `"thako arafat siam ke niyei"`, 8 `😢`)
  - `mid.$gACEpeaNbyYOijc4JpGcXIjBO5HCr` (20:23 — `Md Rijun Islam Neon left the group.`)
  - `mid.$gACEpeaNbyYOijc69JWcXIl0wdUNY` (20:23 — `Akash (2303021) added Md Rijun Islam Neon to the group.`)
- **Fun / Risk:** **Low risk.** Pure bromance theater; everyone was clearly in on the joke.

### 26. The Official "Best Proxy Award" Ceremony (`2026-04-17`)
- **Banglish alt:** *Proxy Oscar 2026*
- **Description:** Siam gives an Oscar speech thanking his proxy squad, Brinto begs him not to expose it publicly, and Kaif crowns Di Pro for pulling off **4 attendances in one class**.
- **How to compute:** Replay `2026-04-17 22:51`–`22:56`.
- **Evidence Message IDs:**
  - `mid.$gACEpeaNbyYOjzaAJb2dnFq_NRBcx` (22:51 — Siam: `"Shoutout to amar bondhu @Palash - 13 @Utsho @Sabbir A. Omi for this semester proxy"`, 9 reacts)
  - `mid.$gACEpeaNbyYOjzaCa02dnFtOpwQn_` (22:52 — Brinto: `"Public koris na mama😔"`)
  - `mid.$gACEpeaNbyYOjzaFj8mdnFwXLhLXy` (22:52 — Kaif: `"And the best proxy award goes to @Di Pro (2303012) Same class a akai 3 ta diye dise nijer ta soho 4 ta"`)
  - `mid.$gACEpeaNbyYOjzaMhpmdnF3W9qvW-` (22:54 — Raja: `"বন্ধু আমার থেকে কম ক্লাস এ গেছে ওর 15/15 এটা কষ্টকর 🥲"`)
- **Fun / Risk:** **Medium risk if public!** Hilarious inside the closed section site; do not share publicly where teachers can see roll numbers.

### 27. The Lost Phone Paradox (`2026-04-18`)
- **Banglish alt:** *Harano Phone-er Biggyan*
- **Description:** A 4-message masterpiece of accidental logic when someone leaves a phone behind in class.
- **How to compute:** Replay `2026-04-18 14:24`–`14:45`.
- **Evidence Message IDs:**
  - `mid.$gACEpeaNbyYOj0PajP2dn7FaisSA1` (14:24 — Labib: `"@everyone কেউ মোবাইল রেখে গিয়েছিস?"`)
  - `mid.$gACEpeaNbyYOj0P2dPmdn7hSm72MY` (14:32 — NEON: `"মোবাইল রেখে গেলে এই মেসেজটা দেখবে কিসে 😭"`, 7 reacts)
  - `mid.$gACEpeaNbyYOj0QC22Wdn7trDLKF5` (14:35 — `Di Pro (2303012) bumped NEON (2303034)'s message`)
  - `mid.$gACEpeaNbyYOj0Qk8eWdn8P0Gkjy-` (14:45 — Labib deadpan: `"আকাশে"`)
- **Fun / Risk:** **Zero risk.** Guaranteed laugh on every single rewatch.

### 28. The Feast of Sec A — #1 Most-Reacted Message of 2026 (`2026-07-09`)
- **Banglish alt:** *Sec A-r Rannabanna & Bhoj*
- **Description:** The peak wholesome moment of the year: Sec A's cooking, cricket/football, and section feast day, topped off by Raja's celebration post that earned **30 reactions** (most of any message all year!).
- **How to compute:** `ORDER BY COUNT(reactions) DESC LIMIT 1`.
- **Evidence Message IDs:**
  - `mid.$gACEpeaNbyYOldotJUGfRUX7vYQo0` (11:07 — Moon's full day itinerary: cooking shift, "টুংটাং ক্রিকেট খেলা", Zuhr prayer, feast)
  - `mid.$gACEpeaNbyYOld7G-9WfRmxx9wUUg` (16:29 — `[CR] Raja ~ 57`'s thank-you post, **30 reactions**: `❤🤍💚💙🧡`)
  - *Pair with:* `mid.$gACEpeaNbyYOjyF6DJWdlxk33uYmM` (Apr 16 — Moon winning 1st place in RCS Portfolio Hackathon, **22 reacts**) and `mid.$gACEpeaNbyYOoVDs2BWiIvXop3mYL` (Nov 28 — Injamul's Lecture Vault GitHub drop, **16 reacts**) for a **"Proud Sec A" Wholesome Reel**.
- **Fun / Risk:** **Zero risk.** Gives the site heart and balance alongside the roasts.

### 29. The "Student of the Year" Copy-Paste Wave (`2026-07-21`)
- **Banglish alt:** *Student of the Year Chain*
- **Description:** Palash drops `"Student of the year @Maisum(2303007) Congratulations!!!"` (17 reacts) plus a 23-react photo, triggering an instant copy-paste chain from Preetom, Moshiur, Shihab, Mahin, Priashis, NEON, plus bumps from Di Pro and Ahnaf.
- **How to compute:** Replay `2026-07-21 17:41`–`18:18`.
- **Evidence Message IDs:**
  - `mid.$gACEpeaNbyYOltcAi4WfhHraeHfhY` (17:41 — Palash's original, 17 reacts incl. `👑`)
  - `mid.$gACEpeaNbyYOlteIf12fhJzM42z9H` (18:18 — Palash's follow-up media, **23 reacts** — tied #3 most-reacted of 2026!)
  - `mid.$gACEpeaNbyYOltcC6tWfhHtzT-orz` & `mid.$gACEpeaNbyYOltcJI82fhHz-Kr1Vv` (chain reactions)
- **Fun / Risk:** **Low risk.** Confirm with admin that Maisum enjoyed the joke/celebration and isn't awkward about being spotlighted.

### 30. The "Rigged" 1st-30 CR Election & Crown Handover (`2026-11-20` to `2026-11-23`)
- **Banglish alt:** *CR Nirbachon: Vote Ekjon, Chair Arekjon*
- **Description:** Kaif declares Moon the sole unopposed nominee; Arafat `[2303009]` enters as challenger, launches a poll, wins **16–1** (even Moon voted for Arafat!) — and 3 days later Brinto removes his own CR tag and crowns **`[CR] Moon [ 2303001]`** anyway.
- **How to compute:** Admin events `created a poll` / `voted for` (`2026-11-20`) + nickname change (`2026-11-23 20:21`–`20:22`).
- **Evidence Message IDs:**
  - `mid.$gACEpeaNbyYOoKOFwWWh95wkvlxuB` (Nov 20 12:19 — Brinto: `"CR nirbachon kobe chas @everyone"`)
  - `mid.$gACEpeaNbyYOoKOJKbmh950APQKXE` (12:20 — Kaif: `"1. Moon"` / `"R keu na"`)
  - `mid.$gACEpeaNbyYOoKO0StGh96fKJp_He` (12:32 — Arafat creates the poll; 16 votes for Arafat, 1 for Moon from Moshiur who voted for BOTH!)
  - `mid.$gACEpeaNbyYOoOg6OK2iCMlAR7P47` (Nov 23 20:22 — `Brinto set the nickname for Md Mominul Islam Moon to [CR] Moon [ 2303001].`)
- **Fun / Risk:** **Zero risk.** Pure democratic satire; everyone laughed at it.

### 31. The Eid Salami Trap (`2026-03-20`)
- **Banglish alt:** *Eid Salami-r Faad*
- **Description:** Right after a 5-day pre-Eid chat silence, Palash breaks the peace by sharing a Facebook profile link claiming *"এই ব্যক্তিটি গ্রুপের সবাইকে সালামি দিবে বলে ওয়াদা করেছে"* — instantly pulling **20 reactions** (17 `😆`, `😹`, `🙏`, `🧐`).
- **How to compute:** Wakeup message after the March 15–20 gap + top `😆` text messages.
- **Evidence Message IDs:**
  - `mid.$gACEpeaNbyYOjPOwUaWdC6bQz6m4G` (20:29 — Palash's salami post, **20 reacts**)
  - `mid.$gACEpeaNbyYOjPRFytWdC8wrUqn_m` (21:10 — Omi: `"Eta ki ami thik dekhtesi... Naki vul dekhtesi 🤨"`)
  - `mid.$gACEpeaNbyYOjPJapTmdC1FcwG0TB` & `mid.$gACEpeaNbyYOjPI-IAGdC0pETMM1x` (Palash & Injamul firing identical 1,567-character Eid Mubarak copy-pastas 8 minutes apart!)
- **Fun / Risk:** **Zero risk.** Pure Eid chaos.

### 32. Hall of Fame One-Liners & The "Honesty Test" (`2026 Quote Museum`)
- **Banglish alt:** *2026-er Shera Dialogue*
- **Description:** A swipeable quote-card gallery of the sharpest standalone lines of 2026 (including the Oct 28 post-exam meltdown where everyone forced a broken math question to match).
- **How to compute:** `highlight = 1` from `data/analysis/labels/chunk_*.jsonl` ranked by `react_cnt` + `funny` score (expand once full labels finish!).
- **Verified Curated Gems (with IDs & dates):**
  - `mid.$gACEpeaNbyYOhpvpvtWbdbUjBDVlK` (`2026-01-01 00:39` — **Brinto**): *"গ্রুপে হ্যাপি নিউ ইয়ার বলা বান্দা গুলো বাদে সবার সংসার আছে🙂💔"* (8 reacts)
  - `mid.$gACEpeaNbyYOi0rMqImcoW3bUGs75` (`2026-02-28 05:27` — **Arafat [2303009]**): *"রহমত দেখা যায়না বন্ধু, অনুভব করতে হয়, যেটা পড়াশোনা করে পাওয়া যায়না, পড়াশোনা is অভিশাপ"*
  - `mid.$gACEpeaNbyYOj006mzmdoglah8T3L` (`2026-04-19 01:20` — **Siam**): *"ei raja singhason bachaite chaile akhono bol bhalo kore class ache ki na"*
  - `mid.$gACEpeaNbyYOj1244eGdpijuQkVLb` (`2026-04-19 20:33` — **NEON**): *"nijer decision e mara khaileo shanti, b sec er decision e mara khaite cr elect korinai"*
  - `mid.$gACEpeaNbyYOkTo-guWeHUpZnc9uB` (`2026-05-12 23:44` — **NEON**): *"verilog ki sheta janina kintu log ke khabe sheta jani (ami)"*
  - `mid.$gACEpeaNbyYOl37qIUWfrnU9EuZ8e` → `mid.$gACEpeaNbyYOl37ulDGfrnZXwS7ZW` → `mid.$gACEpeaNbyYOl37xgS2frncTuIixd` (`2026-07-29` — **Brinto**: *"Jahh cancel koire dilam Assembly ct☹️"* [15 reacts] → **Raiyan**: *"Tr jonno free te potrait banabo nxt din"* → **Akash**: *"portrait dekhe abr ct felay dibe"*)
  - `mid.$gACEpeaNbyYOntM0E6Whg4e8vGJi-` (`2026-10-28 23:21` — **NEON**): *"imagine sir bollo eda honesty test asilo"* (10 reacts, after Di Pro said *"sobai jor kore milaise"*)
  - `mid.$gACEpeaNbyYOnuRpQfWhh9UC3dgsN` (`2026-10-29 19:24` — **Moon**): *"Biye korte hobe ✊"*
- **Fun / Risk:** **Low risk.** Avoid quotes naming specific teachers negatively (e.g., `mid.$gACEpeaNbyYOjcPO7sGdP65xzR_07` naming Zohurul Sir or `mid.$gACEpeaNbyYOkTdKA72eHI02-fSii` roasting CSE dept teachers — funny internally, risky if leaked).

### 33. The Edit Time Capsule ("Before vs. After")
- **Banglish alt:** *Edit-er Age ar Pore*
- **Description:** Messenger saves edit history — revealing the funniest mid-thought backtracks, disclaimers, and typos of 2026.
- **How to compute (SQL):**
  ```sql
  SELECT m.message_id, TO_CHAR(m.ts AT TIME ZONE 'Asia/Dhaka','YYYY-MM-DD HH24:MI') AS t,
         COALESCE(NULLIF(mb.nickname,''), mb.name) AS who, e.content AS before_txt, m.text AS after_txt
  FROM edits e JOIN messages m ON m.message_id = e.original_message_pk
  JOIN members mb ON mb.contact_id = m.sender_id
  WHERE e.content IS DISTINCT FROM m.text;
  ```
- **Verified Gems:**
  - `mid.$gACEpeaNbyYOnzYqgwGhnEVXvus6f` (`2026-11-02` — **Moshiur**): `"sir to janar jnno poraisilo..bolsilo tkn"` → **`".. i am not sure about that"`** (instant legal disclaimer!)
  - `mid.$gACEpeaNbyYOoVD2nUmiIvhdBDIsR` (`2026-11-28` — **Kaif**): `"Just ex cr things"` → `"Just ex cr things Doing his job"`
  - `mid.$gACEpeaNbyYOn1yUTkGhpd_GO5zRx` (`2026-11-04` — **Moon**): `"@Md Mominul Islam কে বিবাহিত এবং সফল গরু ব্যবসায়ী হিদাবে দেখতে চাই"` → `"হিসাবে"`
  - `mid.$gACEpeaNbyYOoOfJw4WiCKzyP55gg` (`2026-11-23` — **Moon**): `"Taka ?"` → `"Taka ar kotojon korbe eita ?"` → `"kotojon korbe eita ?"` (slowly erasing the word "Taka"!)
- **Fun / Risk:** **Low risk.** Hand-pick strictly harmless/funny edits; never expose an edit where someone fixed an embarrassing or sensitive mistake.

---

## Section 3: Pair & Relationship Stats (5 Ideas)

### 34. The #1 Fan Club / *Tomar Biggest Fan*
- **Description:** Which member gave the most total reactions to one specific classmate's messages all year.
- **How to compute (SQL):**
  ```sql
  SELECT COALESCE(NULLIF(m1.nickname,''), m1.name) AS fan,
         COALESCE(NULLIF(m2.nickname,''), m2.name) AS idol, COUNT(*) AS reacts
  FROM reactions r JOIN messages msg ON msg.message_id = r.message_id
  JOIN members m1 ON m1.contact_id = r.actor_id JOIN members m2 ON m2.contact_id = msg.sender_id
  WHERE r.actor_id <> msg.sender_id
  GROUP BY 1, 2 ORDER BY reacts DESC LIMIT 5;
  ```
- **Computed Top 3:**
  1. **Palash-13 → NEON (2303034)** — **90** reactions (51 laughs, 23 hearts!)
  2. **Palash-13 → Brinto \*\-\* {2303026}** — **72** reactions (50 hearts!)
  3. **Riyad [2303040] → NEON (2303034)** — **67** reactions (followed by **Utsho → NEON** with **60**!)
- **Fun / Risk:** **Zero risk.** Pure bromance / hype-squad energy.

### 35. Personal Laugh Track / *Hasir Studio Audience*
- **Description:** Who laughs (`😆`/`😹`) at one specific person's jokes the most — proving NEON literally has a dedicated live studio audience.
- **How to compute (SQL):** Same as #34 with `AND r.reaction IN ('😆','😹')`.
- **Computed Top 3:**
  1. **Palash-13 → NEON** — **51** laughs
  2. **Utsho [2303048] → NEON** — **38** laughs
  3. **Aabir <2303004> → NEON** — **36** laughs
  - *Wild stat:* **ALL 7 of the top 7 laugh-track pairs in Sec A** are different classmates laughing at NEON (Palash 51, Utsho 38, Aabir 36, Riyad 32, Injamul 26, Di Pro 25, Maisum 22)! First non-NEON pair is #8 (`Mahin → Brinto` & `Kaif → Siam`, tied at 22).
- **Fun / Risk:** **Zero risk.** Guaranteed huge laugh on the slide reveal.

### 36. Power Duos / *Sec A-r Shera Juti* (Mutual Reply Pairs)
- **Description:** Pairs who replied directly to each other the most all year (excluding bumps).
- **How to compute (SQL):**
  ```sql
  WITH pairs AS (
    SELECT LEAST(sender_id, reply_to_user_id) AS u1, GREATEST(sender_id, reply_to_user_id) AS u2,
           COUNT(*) AS total,
           COUNT(*) FILTER (WHERE sender_id < reply_to_user_id) AS u1_to_u2,
           COUNT(*) FILTER (WHERE sender_id > reply_to_user_id) AS u2_to_u1
    FROM messages
    WHERE NOT COALESCE(is_admin_message,false) AND reply_to_user_id IS NOT NULL
      AND sender_id <> reply_to_user_id AND COALESCE(text,'') !~ 'bumped .+\''s message$'
    GROUP BY 1, 2
  )
  SELECT COALESCE(NULLIF(m1.nickname,''), m1.name) AS p1, COALESCE(NULLIF(m2.nickname,''), m2.name) AS p2,
         total, u1_to_u2, u2_to_u1
  FROM pairs p JOIN members m1 ON m1.contact_id = p.u1 JOIN members m2 ON m2.contact_id = p.u2
  ORDER BY total DESC LIMIT 5;
  ```
- **Computed Top 3:**
  1. **Brinto ↔ [CR] Moon** — **53** replies (Moon→Brinto 41, Brinto→Moon 12 — *The CR Succession Pipeline!*)
  2. **Brinto ↔ Kaif** — **46** replies (Kaif→Brinto 34, Brinto→Kaif 12)
  3. **Siam ↔ Kaif** — **36** replies (Siam→Kaif 21, Kaif→Siam 15 — *Most Balanced Bestie Banter Duo!*)
- **Fun / Risk:** **Low risk.** Avoid romantic shipping jokes for mixed-gender pairs (e.g. `Kaif ↔ Mariya` #5 with 29, `Kaif ↔ Raisa` #9 with 26) — frame strictly as "Reply Partners / Study-Chat Duos."

### 37. One-Sided Reply Obsession / *Ek-Torfa Reply*
- **Description:** The most lopsided reply relationship in the chat (minimum 20 combined replies) — one person keeps replying, the other barely ever replies back.
- **How to compute (SQL):** From the #36 CTE, filter `total >= 20` and order by `GREATEST(u1_to_u2, u2_to_u1)::numeric / GREATEST(LEAST(u1_to_u2, u2_to_u1), 1) DESC`.
- **Computed Top 3:**
  1. **Di Pro (2303012) → NEON (2303034)** — **22 vs 2** (**11.0 : 1** ratio!)
  2. **Mahin (2303035) → Brinto** — **20 vs 5** (**4.0 : 1**)
  3. **Brinto ← [CR] Moon** (**41 vs 12**, 3.4:1) & **Mahin → Kaif** (**17 vs 5**, 3.4:1)
- **Fun / Risk:** **Zero risk** for boy-to-boy banter like Di Pro → NEON (hilarious roast!). Skip if a sensitive mixed-gender pair ever lands near the top.

### 38. The CR Summoners / *CR-er Nightmare* (Mention Pairs)
- **Description:** Who `@mentions` one specific classmate (usually a CR!) the most to demand routine changes, room numbers, or CT cancellations.
- **How to compute (SQL):**
  ```sql
  SELECT COALESCE(NULLIF(m1.nickname,''), m1.name) AS mentioner,
         COALESCE(NULLIF(m2.nickname,''), m2.name) AS mentioned, COUNT(*) AS cnt
  FROM messages msg CROSS JOIN LATERAL UNNEST(msg.mention_ids) AS tid
  JOIN members m1 ON m1.contact_id = msg.sender_id JOIN members m2 ON m2.contact_id = tid
  WHERE NOT COALESCE(msg.is_admin_message,false) AND msg.sender_id <> tid
  GROUP BY 1, 2 ORDER BY cnt DESC LIMIT 5;
  ```
- **Computed Top 3:**
  1. **Kaif (2303015) → Brinto** — **17** direct mentions
  2. **NEON (2303034) → [CR] Raja ~ 57** — **10** direct mentions
  3. **Brinto → [CR] Raja ~ 57** — **9** direct mentions (*The CR Hotline!*), followed by **Kaif → Raja**, **Mariya → Brinto**, and **Fahim → Brinto** (8 each).
  - *Most `@mentioned` overall:* **Brinto** (**116**), **[CR] Raja ~ 57** (**82**), **[CR] Moon** (**27**), **Arafat [2303009]** (**19** — #1 Non-CR!).
- **Fun / Risk:** **Zero risk.** Validates the CRs' suffering in hilarious data form.

---

## Section 4: Group-Level Stats & Charts (7 Ideas)

### 39. 1st 30 vs. 2nd 30: The Lab-Group Civil War / *1st 30 vs 2nd 30 Juddho*
- **Description:** Every RUET lab splits Sec A into Roll `01–30` and Roll `31–60`. Who carried the chat in 2026 — volume vs. banger ratio?
- **How to compute (SQL):** Tag members by roll number regex (`23030(0[1-9]|[12][0-9]|30)` + `Palash-13` = **1st 30**; `23030(3[1-9]|[45][0-9]|60)` + `Raja ~ 57`, `Injamul ~ 43` = **2nd 30**), aggregate messages, reactions received, and top MVP of each half.
- **Computed Showdown:**
  - **1st 30 (Rolls 01–30):** **4,256 msgs (62.9%)**, **3,651 reacts received** (**0.86** reacts/msg). MVPs: Brinto (786), Kaif (690), Di Pro (355), Moon (340).
  - **2nd 30 (Rolls 31–60):** **2,506 msgs (37.1%)**, **2,490 reacts received** (**0.99** reacts/msg — *higher quality per message!*). MVPs: NEON (674), Raja (367), Raisa (310), Mariya (188).
- **Fun / Risk:** **Zero risk.** Guaranteed playful debate in the chat the second Wrapped drops!

### 40. The 2026 Pulse Calendar & Quiet Seasons / *Chutir Din-er Map*
- **Description:** A GitHub-style 365-day heatmap highlighting the loudest explosions AND the longest silent gaps (mapped to Bangladesh's 2026 holidays!).
- **How to compute (SQL):** Daily counts via `DATE(ts AT TIME ZONE 'Asia/Dhaka')`; silence gaps via `ts - LAG(ts) OVER (ORDER BY ts)`.
- **Computed Milestones:**
  - **Busiest Months:** **April** (1,441 msgs, 52 active) & **January** (1,078 msgs, 58 active). **Quietest Month:** **June** (287 msgs).
  - **Top 3 Loudest Days:** `2026-01-20` (423 user msgs — CT Boycott), `2026-02-14` (165 — Valentine's Drama), `2026-04-06` (151 — Final Exam Reschedule Debate).
  - **Top 3 Quietest Gaps (The Holiday Peace Treaties):**
    1. **8.90 days silent** (`2026-10-14` → `2026-10-22`, wakeup `mid.$gACEpeaNbyYOnlaGsFGhZFxiJTWZe`) — **Durga Puja Vacation**!
    2. **7.73 days** (`2026-03-01` → `03-08`) + **6.69 days** (`03-08` → `03-15`) + **4.89 days** (`03-15` → `03-20`) — **Ramadan & Eid-ul-Fitr Hibernation**!
    3. **7.01 days silent** (`2026-05-21` → `2026-05-28`, wakeup `mid.$gACEpeaNbyYOkntZG72ebZD6PdkJ4`) — **Eid-ul-Adha Vacation**!
- **Fun / Risk:** **Zero risk.** Gorgeous visual centerpiece.

### 41. The Hall-Room Chaos Clock / *Raat 8-tar Adda Meter*
- **Description:** 24-hour radial clock + Day-of-Week bar chart showing when Sec A actually comes alive.
- **How to compute (SQL):** `GROUP BY EXTRACT(HOUR FROM ts AT TIME ZONE 'Asia/Dhaka')` and `EXTRACT(DOW ...)`.
- **Computed Numbers:**
  - **Prime Chaos Window (`20:00–22:59`):** **2,528 msgs (37.2% of the entire year!)** — Peak hour is **8 PM (880)**, followed by **9 PM (846)** and **10 PM (802)**.
  - **Deadest Hour:** **4:00 AM** (**3 msgs** all year — 2 from Di Pro, 1 `🔪` from Priashis!).
  - **Busiest Day:** **Tuesday (1,410 msgs)** — almost 2× **Thursday (706, deadest)** right before the Fri–Sat weekend!
- **Fun / Risk:** **Zero risk.**

### 42. Word & Slang of the Year / *Sec A Dictionary 2026*
- **Description:** A ranked word-cloud & "Academic Trauma vs. Vibes" counter of Sec A's real Bangla + Banglish vocabulary.
- **How to compute (Python over `timeline.jsonl`):** Lowercase, strip URLs/`@mentions`, tokenize Bangla + Latin, filter stopwords, merge Bangla/Banglish equivalents (`ct`+`সিটি`, `sir`+`স্যার`, `boycott`+`বয়কট`).
- **Computed Top Campus Words (Merged Bangla + Banglish):**
  - **#1 `CT / সিটি`:** **341** mentions (273 + 68) — **Undisputed Word of the Year!**
  - **#2 `Sir / স্যার`:** **330** mentions (225 + 105)
  - **#3 `Class / ক্লাস`:** **327** mentions (219 + 108)
  - **#4 `Lab / ল্যাব`:** **322** mentions (265 + 57)
  - **#5 `Vai / Bhai / ভাই`:** **262** mentions (99 + 89 + 74)
  - **Other Iconic Entries:** `ঈদ মোবারক` (**113**), `CR` (**101**), `Routine / রুটিন` (**94**), `Bondhu / বন্ধু` (**84**), `Mama / মামা` (**68**), `Syllabus` (**65**), `Boycott / বয়কট` (**62**), `Cancel` (**44**), `Treat` (**25**), `Proxy` (**13**).
  - **Most-Named Classmates in Text:** `Brinto` (135), `Raja` (108).
- **Fun / Risk:** **Zero risk.** Filter out occasional Banglish swear words (`bal`, `mara`) if you want it clean enough to screenshot in family/batch groups.

### 43. The Emoji Economy & Reaction DNA / *Sec A-r Emotion Breakdown*
- **Description:** Breakdown of all **6,163 reactions** into emotional eras — Love vs. Chaos vs. Academic Pain vs. Consensus Voting.
- **How to compute (SQL):** `SELECT reaction, COUNT(*) FROM reactions GROUP BY 1 ORDER BY 2 DESC`.
- **Computed Numbers:**
  - **Hearts Spectrum (`❤` 2,005 + `🤍` 245 + `💚` 191 + `💙` 137 + `🖤` 64 + `💜` 24):** **2,666 (43.3%)**
  - **Laughs (`😆` 1,874 + `😹` 69):** **1,943 (31.5%)**
  - **Academic Tears (`😢` 652 + `😭` 49):** **701 (11.4%)**
  - **Parliamentary Consensus (`2️⃣` 150 + `3️⃣` 39 + `4️⃣` 15 + `5️⃣` 9):** **213 (3.5%)**
  - **Approval / Royalty (`👍` 200, `😮` 92, `👑` 42, `🙂` 39, `😡` 29):** **402 (6.5%)**
- **Fun / Risk:** **Zero risk.**

### 44. Monthly Mood & Topic Rollercoaster / *Mash-er Vibe Meter*
- **Description:** Stacked area chart of monthly chat mood (`funny`, `savage`, `wholesome`, `complaint`) and topic breakdown (`exam`, `class`, `assignment`, `routine`, `food`, `event`).
- **How to compute (needs full labels):** Group `data/analysis/labels/chunk_*.jsonl` joined with `timeline.jsonl` by `YYYY-MM` and `topic` / `kind`.
- **Partial-Label Sneak Peek (2,517 labeled so far — *needs full labels*):**
  - Top Topics: **Exam** (673), **Class** (528), **Assignment** (202), **Routine** (167), **Tech** (66), **Money** (48), **Event** (46), **Food** (39).
  - Mood spikes: **January & April** lead in pure `funny` + `complaint` volume; **July** spikes in `wholesome` (Sec A Feast!); **October** has the highest funny-to-message ratio!
- **Fun / Risk:** **Low risk.** Avoid spotlighting the `drama` / `teacher` topics in a celebratory chart.

### 45. The 2026 Sec A Storyline / *12 Mash-er 12 Kahini*
- **Description:** A vertical scrollable timeline picking 1 headline episode per month so classmates relive the entire academic year in 30 seconds:
  - **Jan:** New Year's Roast (`01-01`), Shihab's 25-react Roll Assimilation (`01-05`), Great CT Boycott (`01-20`, 481 msgs)
  - **Feb:** Valentine's Love Triangle & NEON's 60s Rage-Quit (`02-14`), Rayan's 23-react Solution (`02-20`), Sehri Philosophy (`02-28`)
  - **Mar:** Ramadan Silence & Palash's Eid Salami Trap (`03-20`)
  - **Apr:** Final Reschedule Wars (`04-06`), Moon's Hackathon Gold (`04-16`), Proxy Oscars (`04-17`), Lost Phone Paradox (`04-18`), Sec A vs B Sovereignty (`04-19`)
  - **May:** Verilog Larp (`05-12`) & Eid-ul-Adha 7-day Hibernation (`05-21`)
  - **Jun:** Quiet Summer + Group Renamed/Photo Updated by NEON (`06-18`)
  - **Jul:** Sec A Cooking & Feast (`07-09`, #1 post!), Maisum Student of the Year (`07-21`), Assembly CT Cancelled (`07-29`)
  - **Aug:** Farhan's New FB Account Rebirth (`08-12`) & Raiyan's 19-react Meme (`08-30`)
  - **Sep:** Semester Peak Chaos & Lab Final Crunch
  - **Oct:** "4 Lab Quizzes + Board Viva" (`10-01`), Injamul's 25-day `Morceli × 13` Nickname Prank on Palash (`10-04`), 8.9-day Puja Silence (`10-14`), The Honesty Test Exam (`10-28`)
  - **Nov:** Muri Party `@everyone` (`11-10`), Arafat Welcome Back (`11-18`, 20 hearts), The 16–1 CR Election Plot Twist (`11-20`–`23`), Injamul's Lecture Vault Drop (`11-28`)
  - **Dec:** Final Reschedule Negotiations & Rizalul Fajr Event (`12-04`)!
- **How to compute:** Curated from monthly top-reacted messages + admin events + top-volume days.
- **Fun / Risk:** **Low risk.** Keep September light/academic-only (skip campus protest specifics).

---

## Section 5: Personal "Wrapped Cards" (2 Comprehensive Card Formats)

### 46. The Classic "Sec A ID Card" Personal Wrapped / *Tomar 2026 Report Card*
- **Description:** Every classmate enters their roll number (e.g. `2303015` — auto-merged across duplicate accounts!) and gets a downloadable 9:16 Instagram/Messenger-story card with 10 personal stats:
  1. **Total Messages & Section Rank** (`#3 of 60 — Top 5% Chatterbox`) + **1st 30 / 2nd 30 badge**
  2. **Signature Emoji & Reaction Style** (e.g. Kaif: `🤍 White Heart Loyal — 46.5%`)
  3. **Your Archetype Badge** (see #51: e.g. *Lightning Reactor*, *Bangla Script Purist*, *Motion Seconder*)
  4. **Peak Activity Hour & Active Days** (`144 days active — Peak at 9 PM`)
  5. **Most-Reacted "Banger" Message** (exact text/media preview + reaction strip + date)
  6. **Your #1 Fan** (who reacted to you most) & **Your Chat Bestie** (top mutual reply partner)
  7. **Reaction Speed Tier** (`Median 18.1s — Faster than RUET Wi-Fi`)
  8. **Bangla vs. Banglish Meter** (e.g. `90.7% Avro / 9.3% Banglish`)
  9. **Stealth Meter** (`Unsent` + `Edited` + `Bumps` + `@everyone` count)
  10. **LLM Vibe Bar (*needs full labels*):** Funny / Helpful / Savage / Wholesome radar chart!
- **How to compute:** Pre-compute a single `wrapped_members.json` indexed by canonical roll number from Postgres + finished `labels/*.jsonl`. For low-message members (<5 msgs), automatically pivot their card to highlight **Reactions Given, Favorite Emoji, Reaction Speed, and Polls Voted** so even quiet classmates get a cool, non-awkward card!
- **Fun / Risk:** **Low risk.** Crucial UX detail: **never** show a "0 messages, LOL loser" card — quiet members get a sleek *"Shadow Observer / Silent Supporter"* layout.

### 47. "Your Chat Twin & Polar Opposite" Card / *Tomar Chat-er Jomoj*
- **Description:** Shows which classmate has the most similar texting rhythm, emoji palette, and topic mix to you — and who is your total opposite (e.g., 3 AM Banglish Comedian vs. 8 AM Bangla-Script CR).
- **How to compute (Python):** Build a normalized feature vector per member (with ≥15 msgs or ≥30 reacts): `[24 hourly buckets, bangla_script_pct, avg_msg_len, react_emoji_mix, topic_distribution (once full labels ready)]`. Compute pairwise cosine similarity; display Top 1 Twin + Top 1 Opposite!
- **Fun / Risk:** **Zero risk.** Pure fun, non-romantic framing ("Data Twin" / "Schedule Twin").

---

## Section 6: Interactive & Fun Site Formats (5 Ideas)

### 48. Quiz: "Ke Bolse Eta?" ("Who Said This?")
- **Description:** 10-round multiple-choice game showing an iconic, hilarious 2026 quote (anonymized) with 4 classmate choices, reaction count hint, and instant reveal with the full thread context!
- **How to compute:** Sample 25–30 curated quotes from `highlight = 1` & `funny = 2` (labels) + high-`😆` messages (SQL), ensuring zero sensitive/teacher-bashing quotes.
- **Ready-to-Use Sample Questions:**
  - *"verilog ki sheta janina kintu log ke khabe sheta jani (ami)"* → **NEON** (`mid.$gACEpeaNbyYOkTo-guWeHUpZnc9uB`)
  - *"মোবাইল রেখে গেলে এই মেসেজটা দেখবে কিসে 😭"* → **NEON** (`mid.$gACEpeaNbyYOj0P2dPmdn7hSm72MY`)
  - *"পড়াশোনা is অভিশাপ"* (sent at 5:27 AM!) → **Arafat [2303009]** (`mid.$gACEpeaNbyYOi0rMqImcoW3bUGs75`)
  - *"And the best proxy award goes to @Di Pro Same class a akai 3 ta diye dise"* → **Kaif** (`mid.$gACEpeaNbyYOjzaFj8mdnFwXLhLXy`)
  - *"Biye korte hobe ✊"* → **[CR] Moon** (`mid.$gACEpeaNbyYOnuRpQfWhh9UC3dgsN`)
- **Fun / Risk:** **Zero risk.** Highest engagement feature on any group Wrapped site.

### 49. Mini-Game: "Match the Heart Color" / *Kar Heart Eta?*
- **Description:** Drag-and-drop speed challenge: match `💚`, `🖤`, `💜`, `🤍`, `💙`, `😹` to Riyad, Raja, Shihab, Kaif, Moon, and Mom before the 15-second timer runs out!
- **How to compute:** Driven directly by the SQL query in Idea #2 (`reactions` color monopoly shares).
- **Fun / Risk:** **Zero risk.** Takes 10 seconds to play and makes everyone laugh at how well they know each other's Messenger habits.

### 50. Quiz: "Guess the Month / Crisis" / *Kon Mash-er Kando?*
- **Description:** Shows a chaotic snippet or silence gap (e.g., *"8.9 days of total silence"*, *"16–1 poll upset"*, *"481 messages in one evening"*, *"20 people demanding Eid salami"*) and asks players to pin it on the 2026 calendar.
- **How to compute:** Drawn from the 12-month Storyline (#45) + top silence gaps (#40).
- **Fun / Risk:** **Zero risk.** Great nostalgia trip through the year.

### 51. Personality Generator: "Your Sec A Archetype" / *Tumi Kon Type-er Sec A Student?*
- **Description:** Assigns every classmate one of 8 custom illustrated RUET CSE 23 archetypes based on their stats (and lets visitors take a 5-question "Which Sec A Legend Are You?" quiz):
  1. **The Hall-Room Comedian** (high `😆` received / `funny=2` — *NEON, Siam*)
  2. **The Shadow Hype Squad** (high react:msg ratio & fast thumb — *Utsho, Mom, Tasin*)
  3. **The Unofficial CR** (high `@everyone`, helpfulness, announcements — *Brinto, Raja, Moon, Kaif*)
  4. **The Motion Seconder** (top `2️⃣–5️⃣` + `"2"` + bump user — *Riyad, Di Pro, Maisum*)
  5. **The Midnight Scholar** (late-night msgs + study links/vaults — *Injamul, Rayan*)
  6. **The Evidence Destroyer** (top unsent % & edit count — *Arafat [2303009], Moshiur*)
  7. **The Avro Purist** (>75% Bangla script — *Mahin, Ishtiaque*)
  8. **The Zen Observer** (low msg count, shows up for polls & big feasts — *Digonto, Mursona, Maliha*)
- **How to compute:** Rule-based classifier over per-member SQL + label z-scores so **every single one of the ~60 real students** gets a flattering, funny archetype.
- **Fun / Risk:** **Zero risk.** Makes sure nobody feels left out or insulted.

### 52. Interactive "Before vs. After" Edit Reveal & CR Stress-O-Meter
- **Description:** Two punchy interactive widgets:
  - **Scratch-to-Reveal Edits:** Click a card showing the final message (e.g., Moshiur's `".. i am not sure about that"` or Moon's `"kotojon korbe eita ?"`) to slide back and see what they *originally* typed before panicking!
  - **2026 CR Stress-O-Meter:** An interactive timeline gauge combining monthly `@everyone` pings + `😢` reactions on CR messages + `CT/boycott/routine` mentions + direct `@mentions` of Brinto/Raja/Moon — watch the needle redline in **January** and **April** and drop to 0 during **Puja** and **Eid**!
- **How to compute:** SQL over `edits` (#33) + monthly composite stress index `everyone_pings*2 + cr_sad_reacts + ct_msgs + cr_mentions`.
- **Fun / Risk:** **Zero risk.** Hilarious tribute to the CRs' blood pressure throughout 2026.
