"use strict";

import { execFile, spawnSync } from "child_process";
import fs from "fs";
import path from "path";
import util from "util";
import { fileURLToPath } from "url";
import { describe, it, expect } from "vitest";

const execFileAsync = util.promisify(execFile);

const currentDir = path.dirname(fileURLToPath(import.meta.url));

const CLI_PATH = path.join(currentDir, "..", "bin", "cli.js");

const FILE_WITH_SOME_EMAILS_PATH = path.join(
    currentDir,
    "fixtures",
    "file-with-some-emails.txt"
);

const FILE_WITHOUT_ANY_EMAILS_PATH = path.join(
    currentDir,
    "fixtures",
    "file-without-emails.txt"
);

const { version } = JSON.parse(
    fs.readFileSync(path.join(currentDir, "..", "package.json"), "utf8")
);

const runWithStdin = (args: string[], input: string) =>
    spawnSync(process.execPath, [CLI_PATH, ...args], {
        input,
        encoding: "utf8",
    });

describe("cli", () => {
    it("prints emails found in a file", async () => {
        const { stdout } = await execFileAsync(process.execPath, [
            CLI_PATH,
            FILE_WITH_SOME_EMAILS_PATH,
        ]);
        expect(stdout.trim()).toEqual(
            "befogiraj@simpleemail.info, reruz@hostguru.info"
        );
    });

    it("prints help with --help and exits with 0", async () => {
        const { stdout } = await execFileAsync(process.execPath, [
            CLI_PATH,
            "--help",
        ]);
        expect(stdout).toContain("Usage:");
        expect(stdout).toContain("--no-fail");
    });

    it("prints help with -h and exits with 0", async () => {
        const { stdout } = await execFileAsync(process.execPath, [
            CLI_PATH,
            "-h",
        ]);
        expect(stdout).toContain("Usage:");
    });

    it("prints the version with --version and -v", async () => {
        for (const flag of ["--version", "-v"]) {
            const { stdout } = await execFileAsync(process.execPath, [
                CLI_PATH,
                flag,
            ]);
            expect(stdout.trim()).toEqual(version);
        }
    });

    it("reads stdin when no file is given", () => {
        const result = runWithStdin([], "Write to <a@b.pl> or (c@d.pl).");
        expect(result.status).toEqual(0);
        expect(result.stdout.trim()).toEqual("a@b.pl, c@d.pl");
    });

    it("reads stdin when the file is -", () => {
        const result = runWithStdin(["-"], "mailto:a@b.pl?subject=x");
        expect(result.status).toEqual(0);
        expect(result.stdout.trim()).toEqual("a@b.pl");
    });

    it("exits with 1 when no emails are found", () => {
        const result = spawnSync(
            process.execPath,
            [CLI_PATH, FILE_WITHOUT_ANY_EMAILS_PATH],
            { encoding: "utf8" }
        );
        expect(result.status).toEqual(1);
        expect(result.stdout).toEqual("");
    });

    it("exits with 0 when no emails are found and --no-fail is set", () => {
        const result = spawnSync(
            process.execPath,
            [CLI_PATH, "--no-fail", FILE_WITHOUT_ANY_EMAILS_PATH],
            { encoding: "utf8" }
        );
        expect(result.status).toEqual(0);
        expect(result.stdout).toEqual("");
    });

    it("prints a one-line error and exits with 2 when the file does not exist", () => {
        const result = spawnSync(
            process.execPath,
            [CLI_PATH, "not-existing-file.txt"],
            { encoding: "utf8" }
        );
        expect(result.status).toEqual(2);
        expect(result.stderr).toContain("Error: ENOENT");
        expect(result.stderr.trim().split("\n")).toHaveLength(1);
    });

    it("exits with 2 on an unknown option", () => {
        const result = spawnSync(process.execPath, [CLI_PATH, "--nope"], {
            encoding: "utf8",
        });
        expect(result.status).toEqual(2);
        expect(result.stderr.trim().split("\n")).toHaveLength(1);
    });
});
