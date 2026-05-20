# MicroBiz Growth Lab — Pilot Testing Packet

A short, practical guide for school clubs and student founders who want to run a
real campaign with MicroBiz Growth Lab and help us turn it into a case study.

---

## Who this is for

MicroBiz Growth Lab is built for **Vietnamese student-led micro-businesses**:

- **School clubs** running fundraising booths (charity weeks, school fairs)
- **Student founders** selling handmade goods (keychains, bracelets, art)
- **Small food/drink booths** (kombucha, lemon tea, snacks) at events
- **Teacher-supervised entrepreneurship classes** wanting a real tool, not a slide deck

You should pilot this if you're:

- Selling **2–10 products** at a real event in the next 4 weeks
- Running for **at least one full day** (or a week-long campaign)
- Comfortable with a teammate updating the dashboard from a phone or laptop
- Willing to share aggregate numbers + a 10-minute feedback call afterward

### Important demo limitation to share with your team

MicroBiz Growth Lab stores all data in **each visitor's browser** (no server,
no auth). That means:

- The menu QR sends customers to the **same app URL**, but each scanner sees
  *their own* fresh demo workspace — **not the booth's live menu data**.
- For real pilots, **print the menu** and stick it on the booth instead of
  asking customers to scan. The QR is still useful for sharing the *app* with
  other student teams.
- All your booth data lives in the browser you set it up on. **Use the same
  device for all order logging during the campaign.**
- Clearing browser data wipes the workspace. Use **Reports → Print → PDF**
  daily as a backup.

A real shared/synced menu arrives in Slice 4 (Supabase auth + multi-device sync).

### When NOT to pilot

You probably **shouldn't** pilot this yet if:

- You need real-money payment processing (we don't do that — you log orders manually)
- You need multi-user real-time sync (it's single-browser persistence today)
- You need accounting-grade tax / VAT handling (we focus on profit, not compliance)

---

## How a student booth should use it

The intended workflow for a 1-week charity / fair campaign:

### Before the event (Day -7 to Day -1)

1. Open the demo at your deployed URL (or run locally — see the main README).
2. Click **Reset demo** in the topbar to clear the seed Vietnamese-booth data.
3. **Settings** → set your workspace name, tagline, default donation %, and a
   short founder description.
4. **Products** → add each item you'll sell. Either:
   - Set `unit cost` directly, **or**
   - Use **Cost Calculator** to build cost from ingredients.
5. **Inventory** → add raw materials with `perProductUsage` mappings (e.g.
   "1 cup needed per kombucha"). The dashboard will auto-detect bottlenecks.
6. **Campaigns** → create your campaign (status: *planned*). Set revenue and
   profit goals, donation %, lessons-learned (leave blank for now).
7. **Public Menu** → check the QR code resolves correctly. Print the menu
   (Cmd/Ctrl-P) and stick it on the booth.

### During the event (Day 0 to Day +N)

8. Set the campaign's status to **active**.
9. After every sale, log it under **Orders** → New Order. Pick the product,
   quantity, payment status, and link to the campaign.
10. Glance at the **Dashboard** between rushes to see live revenue, profit, and
    Insights warnings (e.g. *"Móc khóa selling at 24% margin — bundle it"*).
11. When you sell out, the menu auto-updates (sold-out badges).

### After the event (Day +N+1 to +7)

12. Set the campaign's status to **completed**.
13. Add **lessons learned** to the campaign (free-text reflection).
14. Open **Reports** → select your campaign → **Print / Save as PDF**.
15. Send us the PDF + the feedback form below.

---

## 5-minute setup guide

For a team that just wants to try the app fast (use seed data first, then reset).

```text
1. Open the deployed URL.                              [10 sec]
2. Hit "Try the demo" → Dashboard loads with charity-booth seed.
3. Click around: Products → Calculator → Inventory → Orders.    [2 min]
4. Open Reports → see the auto-generated charity-week report.   [30 sec]
5. Click "Print / Save as PDF" — that's the artifact you'd produce.
6. Topbar → "Reset demo" → confirm. You now have a clean workspace.   [10 sec]
7. Settings → set your workspace name + tagline.                [30 sec]
8. Products → add your first real product (e.g. "Lemonade 5,000₫"). [1 min]
9. Orders → log a fake order to verify the dashboard updates.   [30 sec]
```

If you can do all 9 in under 5 minutes, the app is ready for your team.

---

## Pilot feedback questions

Please answer these in writing or on a 10-minute call after your campaign.

### Setup (Day -7 to Day -1)

1. How long did setup take you (in minutes)?
2. Was anything confusing or missing? Where did you get stuck?
3. Did you use the **Cost Calculator** or set unit cost directly? Why?
4. Did the **Inventory** bottleneck detection match your real constraint?

### During the event

5. Who logged the orders? (One teammate, rotating, the founder?)
6. How often did you check the dashboard? (Every order / hourly / once a day?)
7. Did any **Insight** influence a decision you made? Which one?
8. Did the **sold-out** / **only N left** badges on the public menu help?

### After the event

9. How accurate was the auto-generated **report** vs your gut-feel of how it went?
10. Did you actually use the **lessons learned** field? Why / why not?
11. Did you print the report? Did anyone (school, sponsor) ask to see it?
12. Did the **donation pledge** number land emotionally with your team / customers?

### Overall

13. On a scale of 1–10, would you use this again next semester?
14. What's the **one missing feature** that would push it from useful to indispensable?
15. Would you recommend it to another student team? Why / why not?

---

## What data to collect

Bring these numbers to your feedback session — they form the case study:

| Metric | Source | Why |
|---|---|---|
| Total revenue | Reports → Financial summary | Headline business outcome |
| Total profit | Reports → Financial summary | What you actually kept |
| Profit margin | Reports → Financial summary | Decision-quality proxy |
| Best-selling product (by units) | Reports | Operations insight |
| Most-profitable product (by profit) | Reports | The "best ≠ most profitable" lesson |
| Average order value | Reports | Bundling / upsell opportunity |
| Customers served | Reports → Impact metrics | Reach |
| Pledged to charity | Reports → Donation impact | Social impact in real đồng |
| Insights followed | Memory / notes | Did the assistant help? |
| Insights ignored | Memory / notes | What's noise vs signal? |
| Setup time | Stopwatch | Onboarding friction |
| Order-logging time per sale | Stopwatch (sample 5) | Booth-shift practicality |

A **screenshot of the printed report** is the single most valuable artifact —
it's what a scholarship committee, a sponsor, or a teacher will look at.

---

## How to turn pilot results into case studies

For every pilot team, we want to produce a 1-page case study with this shape:

### Case study template

> **[Team name] — [Event name], [Month Year]**
>
> **The setup**: 1–2 sentences on who they are, what they sold, how big the
> event was.
>
> **The numbers** (from the auto-generated report):
> - Revenue: X.XXX ₫
> - Profit: Y.YYY ₫ (Z% margin)
> - Customers served: N
> - Pledged to [cause]: M ₫
>
> **The decision MicroBiz changed**: 1 paragraph on a moment where an Insight
> or KPI made them re-price, restock, bundle, or stop selling something.
>
> **The lesson learned**: pulled directly from the team's `lessons learned`
> field on the campaign.
>
> **What we'd build next for them**: 1 sentence based on their feedback.

### Producing the case study

1. Get the **report PDF** from the team (Reports → Print → Save as PDF).
2. Get the **feedback form** answers (above).
3. Take a screenshot of their **public menu** with the booth photo if possible.
4. Get team consent to publish (use first names + school + event only).
5. Write the 1-pager. Keep it under 250 words.
6. Add it to a new `docs/case-studies/` folder in this repo.
7. Link it from the landing page's About section.

After 3 pilot teams, we'll have enough material to publish a "real-world
results" page on the marketing site.

---

## Pilot timeline (suggested)

```text
Week 0:  Recruit team, share deploy URL, get them through setup
Week 1:  Pre-event setup, products + inventory + campaign
Week 2:  Live event, daily check-ins
Week 3:  Post-event: reflection, lessons-learned, generate report
Week 4:  Feedback call, write case study
```

---

## Contact

This is a student portfolio project. For pilot enquiries, feedback, or to share
your case study, contact the founder via the email on the GitHub repo.
