import type { ListingPagination } from "@venuecms/sdk-next";
import { describe, expect, it } from "vitest";

import { repaginate } from "./repaginate";

/** As the SDK hands a block of 27 records over at 40 a page. */
const sdkPagination = (page: number): ListingPagination => ({
  page,
  pageNumber: page + 1,
  pageSize: 40,
  count: 27,
  pageCount: 1,
  hasPrev: page > 0,
  hasNext: false,
  links: {
    param: "p0",
    prevHref: page > 0 ? `?artist=x&p0=${page - 1}` : null,
    nextHref: null,
    hrefs: ["?artist=x"],
  },
});

describe("repaginate", () => {
  it("pages over the new total, keeping the other search params", () => {
    const first = repaginate(sdkPagination(0), 46);

    expect(first).toMatchObject({ count: 46, pageCount: 2, hasNext: true });
    expect(first.links).toEqual({
      param: "p0",
      prevHref: null,
      nextHref: "?artist=x&p0=1",
      hrefs: ["?artist=x", "?artist=x&p0=1"],
    });
  });

  it("links the last page back to the first without the param", () => {
    const last = repaginate(sdkPagination(1), 46);

    expect(last).toMatchObject({ hasPrev: true, hasNext: false });
    expect(last.links?.prevHref).toBe("?artist=x");
    expect(last.links?.nextHref).toBeNull();
  });

  it("leaves links off when the SDK had none", () => {
    expect(repaginate({ ...sdkPagination(0), links: null }, 46).links).toBe(
      null,
    );
  });
});
