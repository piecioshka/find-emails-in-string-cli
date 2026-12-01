"use strict";

import fs from "fs";
import path from "path";
import { parseArgs } from "util";

import { findEmails } from "./find-emails";

const EXIT_OK = 0;
const EXIT_NOT_FOUND = 1;
const EXIT_ERROR = 2;

const HELP = `Usage: find-emails-in-string [options] [file]

Find unique email addresses in a text file and print them separated by commas.
Reads standard input when no file is given or the file is "-".

Options:
  --no-fail      exit with 0 even when no emails are found
  -h, --help     print this help
  -v, --version  print the version

Exit codes:
  0  emails found (or none found with --no-fail)
  1  no emails found
  2  error (unreadable file, unknown option)
`;

const readVersion = (): string => {
    const pkgPath = path.join(__dirname, "..", "package.json");
    return JSON.parse(fs.readFileSync(pkgPath, "utf8")).version;
};

const readStdin = async (): Promise<string> => {
    const chunks: Buffer[] = [];
    for await (const chunk of process.stdin) {
        chunks.push(Buffer.from(chunk));
    }
    return Buffer.concat(chunks).toString("utf8");
};

const readInput = (file: string | undefined): Promise<string> => {
    if (file === undefined || file === "-") {
        return readStdin();
    }
    return fs.promises.readFile(file, "utf8");
};

const errorMessage = (error: unknown): string =>
    error instanceof Error ? error.message : String(error);

const parse = (argv: string[]) =>
    parseArgs({
        args: argv,
        allowPositionals: true,
        options: {
            help: { type: "boolean", short: "h" },
            version: { type: "boolean", short: "v" },
            "no-fail": { type: "boolean" },
        },
    });

export const run = async (argv: string[]): Promise<number> => {
    let parsed;
    try {
        parsed = parse(argv);
    } catch (error) {
        console.error(`Error: ${errorMessage(error)}`);
        return EXIT_ERROR;
    }
    const { values, positionals } = parsed;

    if (values.help) {
        process.stdout.write(HELP);
        return EXIT_OK;
    }
    if (values.version) {
        console.log(readVersion());
        return EXIT_OK;
    }
    if (positionals.length > 1) {
        console.error("Error: expected at most one file");
        return EXIT_ERROR;
    }

    const file = positionals[0];
    if (file === undefined && process.stdin.isTTY) {
        process.stderr.write(HELP);
        return EXIT_ERROR;
    }

    let text;
    try {
        text = await readInput(file);
    } catch (error) {
        console.error(`Error: ${errorMessage(error)}`);
        return EXIT_ERROR;
    }

    const emails = findEmails(text);
    if (emails.length === 0) {
        return values["no-fail"] ? EXIT_OK : EXIT_NOT_FOUND;
    }
    console.log(emails.join(", "));
    return EXIT_OK;
};
