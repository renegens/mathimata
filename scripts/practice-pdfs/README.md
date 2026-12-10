# Practice PDFs

HTML sources of the practice PDFs in `public/adult-materials/`. The people, IBANs and
payment codes in them are fictional and have invalid check digits (`GR00`, `RF00`), so they can never be real.

Print a PDF with headless Chromium (A4, no browser header or footer):

```sh
chromium --headless --no-pdf-header-footer \
  --print-to-pdf=public/adult-materials/simeioma-metaforas-iban.pdf \
  file://$PWD/scripts/practice-pdfs/simeioma-metaforas-iban.html
```

Open the result and check that it has one page and the text is correct.

The lesson 28 card (`karta-exaskisis-dilosis`) is printed the same way. Its user name, password, phone number
(`6900000…`), names and school are fictional practice data.

The lesson 29 list (`lista-agoras`) is printed the same way. The shop, the people, the practice card
(`4242 4242 4242 4242`, a well-known test number) and the phone number (`6900000…`) are fictional. The target
total on it (26,91 €) is computed in `src/lib/shop.ts` (`targetCents()`), so change both together.

The lesson 30 note (`rantevou-giatrou`) is printed the same way. The patient, the practice AMKA (11 digits with a
deliberately wrong check digit) and the phone number (`6900000…`) are fictional. The correct slots for its two tasks come
from the slot data in `src/lib/doctor.ts` (`taskOneSlots()`, `firstAfterFive()`), so change the note and the data together.

The lesson 31 sheet (`syntagi-odigies`) is printed the same way. The patient, the practice AMKA and the phone number are the
same fictional data as lesson 30. The medicines, the prescription code, the prices and the amounts in the lesson come from
`src/lib/eprescription.ts` (`MEDICINES`, `patientPaysCents()`, `MORNING_END`); the sheet itself only gives the tasks, the start
date and the 08:00 time, so change both together if the start date or time changes.

The lesson 32 invitation (`prosklisi-synantisis`) is printed the same way. The association, the people, the addresses
(`synantisi.example`) and the meeting code are fictional. The date, the link, the code, the name and the children count come from
`src/lib/videocall.ts` (`MEETING_WHEN`, `MEETING_LINK`, `MEETING_CODE`, `PRACTICE_NAME`, `CHILDREN_COUNT`); change the sheet and the data together.

The lesson 33 note (`taxidi-leoforeio`) is printed the same way. The company (`odoiporos.example`), the people, the practice card and the
phone number (`6900000…`) are fictional. The date, route, passengers, contact details and the target total (38,50 €) come from
`src/lib/bus.ts` (`NOTE`, `targetCents()`, `departuresFor()`); change the note and the data together.
