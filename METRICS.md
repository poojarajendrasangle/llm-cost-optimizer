# Metrics

## North Star: qualified reports per week
A qualified report is one where the visitor saved their email and the estimated savings are over $1,000 a month. This tool exists to hand Meterline teams with large, inefficient workloads. A visit, a calculation or a shared link does not pay Meterline anything, but a saved email from a team that could save over $1,000 a month is a sales lead. It also suits a tool people use a few times a year: it counts valuable moments, not repeat visits.

## Three input metrics that drive it
1. **Calculation rate:** calculations divided by unique visitors. It shows whether the page and the plain-English box make a cold visitor start. Target 40%.
2. **Email capture rate:** emails saved divided by calculations. It shows whether the result is trusted enough to hand over an email. Target 20%.
3. **Share loop rate:** shared report links opened by someone other than their creator, per shared link created. It shows whether each report brings in new visitors without paid spend. Target 1.0 new visitor per link.

A fourth number sits beside these: the share of calculations with savings over $1,000 a month (my assumption is 15%). It depends on who arrives, not on the page, so it tells me whether distribution is reaching the right people.

## What I would instrument first
Nothing is instrumented yet. I would add four server-side events, with no personal data in them:
1. `calculation_run`, with total savings band and the number of lines
2. `share_link_created`
3. `share_link_opened`, marked internal or external from the referrer
4. `lead_saved`, with the spend band

The events can go in a small table in the existing Supabase database, or in Vercel Analytics for page views. I would build the Meterline call button next and add `call_requested`, because that is the real conversion. Today the "Talk to us" box has no button, so a booked call cannot be measured.

## What number would make me change direction
- If email capture stays under 5% after 500 calculations, the result or the email ask is wrong. I would test showing a partial result before the email request, and rewrite the copy.
- If under 5% of calculations show savings over $1,000 a month after 500 calculations, the product works but reaches the wrong people. I would change channels, for example away from hobbyist subreddits and towards engineering-leader communities.
- If share loop rate stays under 0.2 after 100 shared links, the share card is not worth sharing. I would redesign the card around a single striking number.
- If email capture is healthy but nobody requests a call, the tool is a useful calculator and not a lead source, and Meterline should change its offer.