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

Addresses wrapped in `<...>`, `(...)`, quotes or `mailto:` links are found too, a full stop at the end of a sentence is dropped, and duplicates are printed once (in order of first occurrence).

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
