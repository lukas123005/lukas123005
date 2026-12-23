import type { Source } from "./types";

/**
 * Source register. Status "to_verify" means: reputable source, but the page has not yet been
 * opened and checked from the build environment (aad.org was not reachable). Before launch,
 * open each URL, confirm the statement, and switch status to "verified" in the admin dashboard.
 */
export const SOURCES: Source[] = [
  {
    id: "luka-practice",
    title: "Barber Luka professional practice and in-chair experience",
    publisher: "Barber Luka",
    status: "internal",
  },
  {
    id: "aad-healthy-hair",
    title: "Tips for healthy hair",
    publisher: "American Academy of Dermatology",
    url: "https://www.aad.org/public/everyday-care/hair-scalp-care/hair/healthy-hair-tips",
    status: "to_verify",
  },
  {
    id: "aad-dandruff",
    title: "Dandruff: how to treat",
    publisher: "American Academy of Dermatology",
    url: "https://www.aad.org/public/diseases/a-z/dandruff-treat",
    status: "to_verify",
  },
  {
    id: "aad-damage",
    title: "Hair care habits that can damage your hair",
    publisher: "American Academy of Dermatology",
    url: "https://www.aad.org/public/everyday-care/hair-scalp-care/hair/stop-damaging-hair",
    status: "to_verify",
  },
  {
    id: "milady-barbering",
    title: "Milady Standard Barbering (textbook)",
    publisher: "Milady / Cengage",
    status: "to_verify",
  },
];
