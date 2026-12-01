# find-emails-in-string-cli

[![cli-available](https://badgen.net/static/cli/available/?icon=terminal)](#cli)
[![node version](https://img.shields.io/node/v/find-emails-in-string-cli.svg)](https://www.npmjs.com/package/find-emails-in-string-cli)
[![npm version](https://badge.fury.io/js/find-emails-in-string-cli.svg)](https://badge.fury.io/js/find-emails-in-string-cli)
[![downloads count](https://img.shields.io/npm/dt/find-emails-in-string-cli.svg)](https://www.npmjs.com/package/find-emails-in-string-cli)
[![size](https://packagephobia.com/badge?p=find-emails-in-string-cli)](https://packagephobia.com/result?p=find-emails-in-string-cli)
[![license](https://img.shields.io/npm/l/find-emails-in-string-cli.svg)](https://piecioshka.mit-license.org)
[![github-ci](https://github.com/piecioshka/find-emails-in-string-cli/actions/workflows/ci.yml/badge.svg)](https://github.com/piecioshka/find-emails-in-string-cli/actions/workflows/ci.yml)
[![typescript](https://img.shields.io/badge/built%20with-TypeScript-3178c6.svg)](https://www.typescriptlang.org/)

🔨 CLI to find emails in plain text file

![](demo/find-emails-in-string.gif)

## CLI

Installation:

```bash
npm install -g find-emails-in-string-cli
```

```bash
find-emails-in-string /path/to/text-file.txt

admin@example.org, webmaster@example.org, root@example.org
```

Addresses wrapped in `<...>`, `(...)`, quotes or `mailto:` links are found too, a full stop at the end of a sentence is dropped, and duplicates are printed once (in order of first occurrence). Duplicates are compared ignoring letter case, so `Jan@Example.org` and `jan@example.org` give one result: the form that appears first.

What is not treated as an address:

- a local part (before `@`) with two dots in a row, ending with a dot, or longer than 64 characters, e.g. `a..b@x.com`;
- a domain with two dots in a row or a label starting or ending with a hyphen, e.g. `a@x..com`, `a@-x.com`;
- file names that look like addresses: a domain ending with `.png`, `.jpg`, `.jpeg`, `.gif`, `.svg`, `.webp`, `.avif`, `.ico`, `.css`, `.js` or `.map`, e.g. Retina images like `image@2x.png` or versioned assets like `jquery@3.7.js`. A real address in such a domain (`.map` is a real top-level domain) is skipped too.

Searching takes linear time, so a large minified file is processed in milliseconds.

Read from standard input when no file is given or the file is `-`:

```bash
cat x | find-emails-in-string
curl -s https://example.org | find-emails-in-string -
```

Options:

```bash
find-emails-in-string --help       # -h
find-emails-in-string --version    # -v
find-emails-in-string --no-fail x  # exit with 0 even when no emails are found
```

### Exit codes

| Code | Meaning                                             |
| ---- | --------------------------------------------------- |
| `0`  | Emails found (or none found with `--no-fail`)       |
| `1`  | No emails found                                     |
| `2`  | Error: unreadable file or unknown option (one line) |

## Node.js

```js
const findEmailsInFile = require("find-emails-in-string-cli");

await findEmailsInFile("notes.txt"); // "a@b.pl, c@d.pl"
findEmailsInFile.findEmails("Write to <a@b.pl>."); // ["a@b.pl"]
```

## Credits

Thanks to [alexemrie](https://github.com/alexemrie) for the package
[find-emails-in-string](https://github.com/alexemrie/find-emails-in-string),
which versions 1.x of this CLI were built on.

## License

[The MIT License](https://piecioshka.mit-license.org) @ 2026
