# Fastest Log Secret Redactor

A Node.js entry for the make.fun bounty "Fastest Log Secret Redactor:
Mask PII & Keys". It reads the log in the input directory, masks API
keys (`[KEY]`), email addresses (`[EMAIL]`) and 16-digit card numbers
(`[CARD]`) in that exact order, and writes the sanitized text to the
output directory, leaving every other byte untouched.

Run it with `node main.ts`; it reads `MAKEFUN_INPUT_DIR` (default
`/input`) and writes `MAKEFUN_OUTPUT_DIR` (default `/output`).
