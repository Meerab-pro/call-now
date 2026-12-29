# Call Now

**A fever after chemotherapy is an emergency.** White cells are usually lowest 7 to 12 days after treatment, and in those days a fever is often the only sign of a dangerous infection. Guidelines ask for antibiotics within 60 minutes.

- **The 2am story** (`index.html`): day 9, you wake shivering, the thermometer says 38.4. Go back to sleep, take paracetamol, or call the hospital? Each choice shows what really happens.
- **Check a temperature** (`check.html`): type a reading in °C or °F. It gives the answer cancer teams give, step by step, and keeps your 24-hour number on the phone for 2am.

It never tells anyone they are fine. The mildest answer is "keep the thermometer close".

## The rules
All in `js/fever.js`, each with its source:
- 38.3°C (101°F) once, or 38.0°C (100.4°F) held for an hour = the emergency fever (IDSA)
- Above 38.0°C: call straight away (American Cancer Society)
- No fever but feeling wrong: still call, because fever can be absent
- Never take paracetamol first, because it hides the fever

`node --test tests/` runs 12 tests, including one that checks the app never says "fine" or "safe".

## Limits
Not a doctor, not a medical device, never tested with real patients.

## Sources
- CDC, neutropenia and infection risk: https://www.cdc.gov/cancer-preventing-infections/patients/neutropenia.html
- Time to antibiotics and mortality: https://pmc.ncbi.nlm.nih.gov/articles/PMC10911541
- Mixed evidence on the 60-minute target: https://ascopost.com/articles/2023/01-january/delaying-antibiotics-may-not-affect-overall-survival-among-inpatients-with-cancer-who-have-neutropenic-fever/
- American Cancer Society, fever: https://www.cancer.org/cancer/managing-cancer/side-effects/infections/fever.html

Built for CodeTheCure Winter Hackathon 2026. AI (Claude) suggested the idea and wrote the code.
