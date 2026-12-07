import type { ListingPagination } from "@venuecms/sdk-next";

/**
 * A listing block's pagination redone for a different total: the block's own
 * page and page size (the author's settings, and where the reader is), but the
 * counts, flags and links worked out over `count` records rather than the ones
 * the SDK fetched for it. For a block that draws more than the SDK resolved,
 * e.g. this site's products and the linked sites' together.
 *
 * The SDK's links are query strings carrying every other search param (see its
 * pageHref); each page's is rebuilt from one of them with this block's param
 * set, which is left off for page 0, as the SDK does.
 */
export const repaginate = (
  pagination: ListingPagination,
  count: number,
): ListingPagination => {
  const { page, pageSize, links } = pagination;
  const pageCount = Math.ceil(count / pageSize);
  const hasPrev = page > 0;
  const hasNext = (page + 1) * pageSize < count;

  const base = links
    ? (links.hrefs[0] ?? links.prevHref ?? links.nextHref)
    : null;
  const href = (target: number) => {
    const params = new URLSearchParams(base ?? "");

    if (target > 0) {
      params.set(links!.param, String(target));
    } else {
      params.delete(links!.param);
    }

    return `?${params}`;
  };

  return {
    ...pagination,
    count,
    pageCount,
    hasPrev,
    hasNext,
    links:
      links && base != null
        ? {
            param: links.param,
            prevHref: hasPrev ? href(page - 1) : null,
            nextHref: hasNext ? href(page + 1) : null,
            hrefs: Array.from(
              { length: Math.min(pageCount, 200) },
              (_, index) => href(index),
            ),
          }
        : links,
  };
};
