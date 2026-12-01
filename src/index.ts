"use strict";

import fs from "fs";

import { findEmails } from "./find-emails";

const findEmailsInFile = async (filename: string): Promise<string> => {
    const content = await fs.promises.readFile(filename, "utf8");
    return findEmails(content).join(", ");
};

findEmailsInFile.findEmails = findEmails;

export = findEmailsInFile;
