# Barber Luka: Personal Consultation eBook (SQ / EN)

An interactive PDF: the reader taps their answers (face shape → hair type → scalp → beard) and internal links take them to their personal answer page.
All answers are calculated by the Barber Luka recommendation engine (`../barber-luka-platform/src/engine`) from its knowledge base.

Rebuild after editing the knowledge base:
```bash
cd ../barber-luka-platform && npx tsx ../consultbook/dump.ts && mv data.json ../consultbook/
cd ../consultbook && python3 build.py && node pdf.js
```
