import { type Product, getProfileProducts, getSite } from "@venuecms/sdk-next";

import {
  getLinkedProducts,
  parseLinkedSiteKeys,
} from "@/lib/utils/linkedEvents";
import { byReleaseDate } from "@/lib/utils/releaseDate";

/**
 * The linked site keys from this site's template config, with this site's id;
 * undefined when the site failed to load.
 */
export const getLinkedSiteConfig = async () => {
  const { data: site } = await getSite();

  return site
    ? {
        siteId: site.id,
        linkedSiteKeys: parseLinkedSiteKeys(
          site.settings?.publicSite?.template?.config?.linkedSiteKeys,
        ),
      }
    : undefined;
};

/**
 * A profile's products: those this site files under it and, when the
 * profile's slug is also one of the linked site keys (the "fire" profile and
 * the "fire" site), every product of that linked site, which is the act's own
 * catalogue; as with the profile's events (getProfileSiteEvents). Together,
 * newest release first (byReleaseDate). `siteId` is this site's, for telling
 * the two apart.
 */
export const getProfileSiteProducts = async ({
  slug,
  limit,
}: {
  slug: string;
  limit: number;
}): Promise<{ siteId?: string; products: Array<Product> }> => {
  const [{ data: own }, config] = await Promise.all([
    getProfileProducts({ slug, limit }),
    getLinkedSiteConfig(),
  ]);

  const linked = config?.linkedSiteKeys.includes(slug)
    ? await getLinkedProducts([slug], { limit })
    : [];

  return {
    siteId: config?.siteId,
    products: byReleaseDate([...(own?.records ?? []), ...linked]).slice(
      0,
      limit,
    ),
  };
};
