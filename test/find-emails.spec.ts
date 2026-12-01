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
});
