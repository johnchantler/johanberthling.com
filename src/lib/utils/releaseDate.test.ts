import { describe, expect, it } from "vitest";

import { byReleaseDate, releaseTime } from "./releaseDate";

const product = (name: string, ...dates: Array<string | null>) => ({
  name,
  variants: dates.map((publicationDate) => ({ publicationDate })),
});

describe("releaseTime", () => {
  it("takes the earliest variant's date", () => {
    expect(
      releaseTime(product("a", "2019-05-24", "2019-01-24", null) as never),
    ).toBe(Date.parse("2019-01-24"));
  });

  it("is undefined without a dated variant", () => {
    expect(releaseTime(product("a", null) as never)).toBeUndefined();
    expect(releaseTime({ variants: undefined } as never)).toBeUndefined();
  });
});

describe("byReleaseDate", () => {
  it("puts the newest first and undated last, keeping ties in order", () => {
    const sorted = byReleaseDate([
      product("undated"),
      product("2009", "2009-08-10"),
      product("2027", "2027-01-22"),
      product("2016 a", "2016-01-15"),
      product("2016 b", "2016-01-15"),
    ] as never[]) as Array<{ name: string }>;

    expect(sorted.map(({ name }) => name)).toEqual([
      "2027",
      "2016 a",
      "2016 b",
      "2009",
      "undated",
    ]);
  });
});
