# How a country list is built

Every list linked from the globe follows the same format and the same rules. The model to copy is
[china-osint](https://github.com/Ghongha007/china-osint): its `research/entries.json` holds the list, and
`build_readme.py` turns that file into the README, so the list and its "checked" dates never drift apart.

## The files

| File | What |
|---|---|
| `research/entries.json` | The list: usually 150 to 190 entries. Quality matters more than count |
| `research/NOTES.md` | Research notes: what moved or died, what you could not confirm, what you left out and why |
| `HEADER.md` | The introduction, "How to read the tables", "What is deliberately left out", "Using these sources well" |
| `FOOTER.md` | Contributing, related lists, licence |
| `categories.txt` | The sections, in reading order |
| `build_readme.py` | Builds `README.md` from the files above |

## An entry

```json
{
  "category": "Courts and law",
  "name": "English name (name in the local script)",
  "url": "https://...",
  "what": "One sentence, starting with a verb, on what a journalist can find or do there.",
  "access": "open | free login | captcha | paid | partly paid",
  "run_by": "Who runs it",
  "status": "ok | unreachable | changed",
  "checked": "YYYY-MM-DD",
  "note": "Optional caveat"
}
```

- **Open every link on the day you add it.** `ok` means it loaded and is what the entry says. `changed` means it
  moved or was renamed: give the new address and say what changed. `unreachable` means it was blocked or timed out
  for you but there is good reason to believe it works in a browser or from inside the country; say why in the notes.
- **Describe only what you saw or can source.** Never guess an address.
- **Say whose data it is.** A government portal, state media, an opposition outlet, an advocacy group and a think
  tank each have reasons to be right or wrong. If a source is funded by a government or campaigns for a cause, say so.
- **Names:** English first, the local-script name in brackets where it helps people search.
- **Style:** plain English, one sentence, no hype.

## What goes in

Company and financial records; sanctions and export controls; courts and law; government and officials;
procurement; land and environment; maps and satellite imagery; military and defence; maritime and aviation;
statistics and open data; media and platform monitoring; human rights documentation; investigative outlets and
research groups; archives; language and research tools. A global tool belongs in a country list only if it has a
clear use for that country.

## What stays out, always

- Services that look up a private person's phone number, address, identity number, vehicle or family records.
- Tools for unmasking social-media accounts.
- Anything built on leaked or breached personal data, and paid "people search".

A documented research release of leaked material may be listed only if it is a recognised research source and is
clearly marked.

## Safety

Each list says, for its country, what a reporter should weigh before searching or contacting people: risks to
people inside the country, laws on data and state secrets, and sanctions rules on paying for services.

## Checks before a list goes on the globe

Every entry is checked again by someone who did not write it: does the link open, is the description right, is the
owner named correctly. Then one line is added to `data/lists.json` in this repo (see the README).
