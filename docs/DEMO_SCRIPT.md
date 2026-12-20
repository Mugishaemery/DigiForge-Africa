# Live demo script (about 5 minutes)

Prepare: `npm run seed:demo`, then `npm run dev`. Use two browser windows: student and teacher.

1. **Landing page** (20 s): "Learn. Build. Prove." Point at the passport stamp: this is what students earn.
2. **Log in as the student** (`student@digiforge.africa` / `Student123!`). Show the dashboard: missions, skills, streak, progress.
3. **Cybersecurity academy → Spot the Phishing Message.** Flag the sender, subject, link and request for a PIN. First submit a weak attempt (flag only the footer, choose "ignore"), and show the feedback explaining each miss.
4. **Ask the Forge coach** "Why was I wrong?" then press **Give me a hint**. Point at the label on the reply: AI guidance vs built-in hint. Say: the coach teaches, the rubric grades.
5. **Try again and pass.** Show "Skill unlocked".
6. **Skills Passport**: open the new record, click **Verify** to show the public verification page (this is the evidence, not just a certificate).
7. **Switch to RW** in the navbar to show Kinyarwanda interface strings.
8. *(optional)* **Code mission**: show the failing tests on the broken starter code, fix the two bugs, watch it pass.
9. **Teacher window** (`teacher@digiforge.africa` / `Teacher123!`): show the mission "Most missed" lists and per-student completion. Say: teach to the gap.
10. **Close**: "A student has not just completed a lesson. They have demonstrated a skill and hold verifiable evidence."

Backup if the network fails: the production build caches visited lessons and missions, and drafts are saved locally.
