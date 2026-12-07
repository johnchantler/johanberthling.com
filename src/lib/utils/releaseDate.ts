import type { Product } from "@venuecms/sdk-next";

/**
 * When a product came out: the earliest publication date among its variants
 * (its formats; a reissue is a later variant of the same record). Undefined
 * when no variant has one.
 */
export const releaseTime = ({
  variants,
}: Pick<Product, "variants">): number | undefined => {
  const times = (variants ?? [])
    // Typed loosely by the SDK: an ISO string over the wire.
    .map(({ publicationDate }) =>
      publicationDate ? new Date(publicationDate as string).getTime() : NaN,
    )
    .filter((time) => !Number.isNaN(time));

  return times.length ? Math.min(...times) : undefined;
};

/**
 * Newest release first, across sites; products with no release date last, in
 * the order they came. Returns a new array.
 */
export const byReleaseDate = <T extends Pick<Product, "variants">>(
  products: ReadonlyArray<T>,
): Array<T> =>
  products
    .map((product, index) => ({ product, index, time: releaseTime(product) }))
    .sort((a, b) =>
      a.time === b.time
        ? a.index - b.index
        : a.time === undefined
          ? 1
          : b.time === undefined
            ? -1
            : b.time - a.time,
    )
    .map(({ product }) => product);
