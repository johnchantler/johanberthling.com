import { type ListingPagination, getProducts } from "@venuecms/sdk-next";
import { getTranslations } from "next-intl/server";

import { Link } from "@/lib/i18n";
import { getLinkedProducts } from "@/lib/utils/linkedEvents";
import { byReleaseDate } from "@/lib/utils/releaseDate";

import { ProductCoversGrid } from "@/components/ListProduct";
import { getLinkedSiteConfig } from "@/components/Profile/profileProducts";

import { repaginate } from "./repaginate";

/**
 * Generous: each site's whole catalogue is read, since the merged list can
 * only be paged once it is all in hand and sorted.
 */
const CATALOGUE_LIMIT = 200;

/**
 * A product listing page's covers (e.g. Recordings): this site's whole
 * catalogue and every linked site's together, newest release first (see
 * byReleaseDate), as the home page's event listing mixes in theirs.
 *
 * Grows by the block's own page size: the first page, then "show more" adds
 * the next page's covers under those already showing, up to and including
 * the page the reader is on (from the SDK's `pagination`, worked out again
 * over the merged list by repaginate). It is a link, so the longer list has
 * its own URL, and it keeps the scroll position, so the reader stays where
 * they were while the new covers fade in below. A block with no page size has
 * no pagination and shows everything.
 *
 * Unlike the rest of the listing blocks, this one fetches: the SDK resolves
 * only this site's records for the block, so they are left aside and its
 * ordering and filters don't apply here.
 */
export const ProductCoversWithLinked = async ({
  pagination,
}: {
  pagination: ListingPagination | null;
}) => {
  const [{ data: own }, config, t] = await Promise.all([
    getProducts({ limit: CATALOGUE_LIMIT }),
    getLinkedSiteConfig(),
    getTranslations("pagination"),
  ]);
  const linked = config
    ? await getLinkedProducts(config.linkedSiteKeys, {
        limit: CATALOGUE_LIMIT,
      })
    : [];

  const all = byReleaseDate([...(own?.records ?? []), ...linked]);
  const merged = pagination ? repaginate(pagination, all.length) : null;
  const products = merged
    ? all.slice(0, (merged.page + 1) * merged.pageSize)
    : all;
  const moreHref = merged?.links?.nextHref;

  if (!products.length) {
    return null;
  }

  return (
    <div className="flex flex-col gap-12">
      <ProductCoversGrid
        products={products}
        siteId={config?.siteId}
        // The covers this page added fade in in turn; earlier ones were
        // already on screen.
        staggerFrom={merged ? merged.page * merged.pageSize : 0}
        fadeOnAllScreens
      />
      {moreHref ? (
        // Under the page title: the same 8-column grid the product listing
        // page lays out on (see PageListing), in the title's column 3.
        <div className="text-sm text-secondary lg:grid lg:grid-cols-8 lg:gap-x-5">
          <div className="lg:col-span-6 lg:col-start-3">
            <span aria-hidden className="opacity-30">
              /
            </span>{" "}
            <Link href={moreHref} scroll={false} className="hover:text-primary">
              {t("show_more")}
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
};
