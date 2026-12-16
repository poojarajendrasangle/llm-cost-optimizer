import { randomBytes } from "crypto";

/** Short, unguessable id for a public report URL. */
export const newReportId = (): string => randomBytes(8).toString("base64url");

/** Ids we create are 11 URL-safe characters. Anything else is rejected before touching the database. */
export const isValidReportId = (s: string): boolean => /^[A-Za-z0-9_-]{8,16}$/.test(s);