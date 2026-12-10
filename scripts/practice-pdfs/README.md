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
