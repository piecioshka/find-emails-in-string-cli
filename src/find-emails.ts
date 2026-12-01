"use strict";

/**
 * Runs of characters that can make up an address, including the "@".
 * A single character class with no lookahead cannot backtrack, so the
 * whole text is scanned once (linear time).
 */
const CANDIDATE_RUN = /[\p{L}\p{N}._%+\-@]+/gu;
const DOMAIN_PREFIX = /^[\p{L}\p{N}.-]*/u;
const TOP_LEVEL_DOMAIN = /^\p{L}{2,}$/u;

const MAX_LOCAL_LENGTH = 64;
const MAX_DOMAIN_LENGTH = 253;
const MAX_LABEL_LENGTH = 63;

/**
 * Endings of file names that look like addresses, e.g. "image@2x.png"
 * (Retina images) or "jquery@3.7.js" (versioned assets).
 */
const ASSET_EXTENSIONS = new Set([
    "png",
    "jpg",
    "jpeg",
    "gif",
    "svg",
    "webp",
    "avif",
    "ico",
    "css",
    "js",
    "map",
]);

const isValidLabel = (label: string): boolean =>
    label.length > 0 &&
    label.length <= MAX_LABEL_LENGTH &&
    !label.startsWith("-") &&
    !label.endsWith("-");

/**
 * Return the longest valid domain at the start of the text, or "" when
 * there is none. Trailing dots and hyphens (punctuation) are dropped.
 */
const readDomain = (text: string): string => {
    const run = (DOMAIN_PREFIX.exec(text)?.[0] ?? "").replace(/[.-]+$/, "");
    const labels = run.split(".");
    let length = 0;
    let best = "";
    for (let i = 0; i < labels.length; i++) {
        const label = labels[i];
        if (!isValidLabel(label)) {
            break;
        }
        length += label.length + (i > 0 ? 1 : 0);
        if (i > 0 && TOP_LEVEL_DOMAIN.test(label)) {
            best = run.slice(0, length);
        }
    }
    if (best.length > MAX_DOMAIN_LENGTH) {
        return "";
    }
    return best;
};

const isValidLocal = (local: string): boolean =>
    local.length > 0 &&
    local.length <= MAX_LOCAL_LENGTH &&
    !local.endsWith(".") &&
    !local.includes("..");

const isAsset = (domain: string): boolean => {
    const tld = domain.slice(domain.lastIndexOf(".") + 1).toLowerCase();
    return ASSET_EXTENSIONS.has(tld);
};

/**
 * Find addresses in one run of address characters, e.g. "a@b.pl;"
 * already split into parts around every "@".
 */
const findInRun = (run: string): string[] => {
    const parts = run.split("@");
    const found: string[] = [];
    let consumed = 0;
    for (let i = 0; i < parts.length - 1; i++) {
        const local = parts[i].slice(consumed).replace(/^\.+/, "");
        const domain = readDomain(parts[i + 1]);
        consumed = 0;
        if (isValidLocal(local) && domain !== "" && !isAsset(domain)) {
            found.push(`${local}@${domain}`);
            consumed = domain.length;
        }
    }
    return found;
};

/**
 * Find unique email addresses in a text, in order of first occurrence.
 * Duplicates are compared ignoring letter case; the first form is kept.
 */
export const findEmails = (text: string): string[] => {
    const unique = new Map<string, string>();
    for (const [run] of text.matchAll(CANDIDATE_RUN)) {
        if (!run.includes("@")) {
            continue;
        }
        for (const email of findInRun(run)) {
            const key = email.toLowerCase();
            if (!unique.has(key)) {
                unique.set(key, email);
            }
        }
    }
    return [...unique.values()];
};
