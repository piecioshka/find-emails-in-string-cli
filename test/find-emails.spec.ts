"use strict";

import { describe, it, expect } from "vitest";

import { findEmails } from "../src/find-emails";

describe("findEmails", () => {
    it("finds an email wrapped in angle brackets", () => {
        expect(findEmails("Jan Kowalski <a@b.pl>")).toEqual(["a@b.pl"]);
    });

    it("finds an email wrapped in parentheses", () => {
        expect(findEmails("contact (a@b.pl) today")).toEqual(["a@b.pl"]);
    });

    it("finds an email wrapped in quotes", () => {
        expect(findEmails('reply to "a@b.pl", please')).toEqual(["a@b.pl"]);
    });

    it("finds an email in a mailto link", () => {
        expect(
            findEmails('<a href="mailto:a@b.pl?subject=x">write</a>')
        ).toEqual(["a@b.pl"]);
    });

    it("drops the full stop at the end of a sentence", () => {
        expect(findEmails("Write to a@b.pl.")).toEqual(["a@b.pl"]);
    });

    it("finds emails with Polish characters", () => {
        expect(findEmails("Łukasz: łukasz.żółć@przykład.pl")).toEqual([
            "łukasz.żółć@przykład.pl",
        ]);
    });

    it("keeps subdomains, plus tags and digits", () => {
        expect(findEmails("x+tag@sub.example.co.uk, user42@host-1.io")).toEqual(
            ["x+tag@sub.example.co.uk", "user42@host-1.io"]
        );
    });

    it("removes duplicates and keeps the order of first occurrence", () => {
        expect(findEmails("c@d.pl a@b.pl c@d.pl\na@b.pl e@f.pl")).toEqual([
            "c@d.pl",
            "a@b.pl",
            "e@f.pl",
        ]);
    });

    it("returns an empty array when there are no emails", () => {
        expect(findEmails("no addresses here, just @mentions and a.b")).toEqual(
            []
        );
    });

    it("drops leading dots glued to the address", () => {
        expect(findEmails("see ...a@b.pl")).toEqual(["a@b.pl"]);
    });

    it("rejects consecutive dots in the local part", () => {
        expect(findEmails("a..b@x.com")).toEqual([]);
    });

    it("rejects a dot at the end of the local part", () => {
        expect(findEmails("a.@x.com")).toEqual([]);
    });

    it("rejects consecutive dots in the domain", () => {
        expect(findEmails("a@x..com")).toEqual([]);
    });

    it("rejects a domain label that starts or ends with a hyphen", () => {
        expect(findEmails("a@-x.com b@x-.com c@x.-com")).toEqual([]);
    });

    it("keeps a hyphen inside a domain label", () => {
        expect(findEmails("a@my-host.example.com")).toEqual([
            "a@my-host.example.com",
        ]);
    });

    it("drops trailing hyphens and dots after the domain", () => {
        expect(findEmails("mail a@b.pl-- or c@d.pl...")).toEqual([
            "a@b.pl",
            "c@d.pl",
        ]);
    });

    it("ignores image and asset file names that look like emails", () => {
        const text = [
            "image@2x.png",
            "logo@3x.JPG",
            "photo@2x.jpeg",
            "anim@2x.gif",
            "icon@2x.svg",
            "hero@2x.webp",
            "hero@2x.avif",
            "favicon@2x.ico",
            "styles@1.2.css",
            "jquery@3.7.js",
            "bundle@1.0.map",
        ].join(" ");
        expect(findEmails(text)).toEqual([]);
    });

    it("removes duplicates ignoring letter case and keeps the first form", () => {
        expect(
            findEmails("Jan@Example.ORG, jan@example.org, JAN@EXAMPLE.ORG")
        ).toEqual(["Jan@Example.ORG"]);
    });

    it("finds addresses next to each other separated by punctuation", () => {
        expect(findEmails("a@b.pl;c@d.pl,e@f.pl")).toEqual([
            "a@b.pl",
            "c@d.pl",
            "e@f.pl",
        ]);
    });

    it("rejects a local part longer than 64 characters", () => {
        expect(findEmails(`${"a".repeat(65)}@b.pl`)).toEqual([]);
        expect(findEmails(`${"a".repeat(64)}@b.pl`)).toEqual([
            `${"a".repeat(64)}@b.pl`,
        ]);
    });
});

describe("findEmails performance", () => {
    const MB = 1_000_000;
    const LIMIT_MS = 200;

    const measure = (text: string): { ms: number; result: string[] } => {
        const start = performance.now();
        const result = findEmails(text);
        return { ms: performance.now() - start, result };
    };

    it("handles a 1 MB word with an @ but no address in linear time", () => {
        const half = MB / 2;
        const { ms, result } = measure(
            `${"a".repeat(half)}@${"b".repeat(half)}`
        );
        expect(result).toEqual([]);
        expect(ms).toBeLessThan(LIMIT_MS);
    });

    it("handles 1 MB of dotted words followed by @ in linear time", () => {
        const { ms, result } = measure(`${"a.".repeat(MB / 2)}@x`);
        expect(result).toEqual([]);
        expect(ms).toBeLessThan(LIMIT_MS);
    });

    it("handles 1 MB of @ signs and dots in linear time", () => {
        const { ms, result } = measure("a@.".repeat(MB / 3));
        expect(result).toEqual([]);
        expect(ms).toBeLessThan(LIMIT_MS);
    });

    it("handles 1 MB of text with many addresses in linear time", () => {
        const chunk = "Write to user1@example.org or <x.y+z@sub.host.pl>. ";
        const text = chunk.repeat(Math.ceil(MB / chunk.length));
        const { ms, result } = measure(text);
        expect(result).toEqual(["user1@example.org", "x.y+z@sub.host.pl"]);
        expect(ms).toBeLessThan(LIMIT_MS);
    });
});
