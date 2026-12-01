"use strict";

const EMAIL_PATTERN = /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.\p{L}{2,}/gu;

const trimDots = (email: string): string => email.replace(/^\.+/, "");

/**
 * Find unique email addresses in a text, in order of first occurrence.
 */
export const findEmails = (text: string): string[] => {
    const matches = text.match(EMAIL_PATTERN) ?? [];
    return [...new Set(matches.map(trimDots))];
};
