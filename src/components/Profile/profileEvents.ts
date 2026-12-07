import {
  type Event,
  type Site,
  getProfileEvents,
  getSite,
} from "@venuecms/sdk-next";

import { getLinkedEvents, parseLinkedSiteKeys } from "@/lib/utils/linkedEvents";

export type ProfileEventsFilter = {
  upcoming?: boolean;
  lt?: number;
  dir?: "asc" | "desc";
};

export type SiteEvent = { event: Event; site: Site };

/** Unique across sites: event ids are only unique within one. */
export const keyOf = ({ event, site }: SiteEvent) => `${site.id}:${event.id}`;

/**
 * A profile's events: those this site files under it, and, when the profile's
 * slug is also one of the linked site keys (the "fire" profile and the "fire"
 * site), every event of that linked site, which is the act's own. Sorted by
 * start in the filter's direction (ascending unless it says "desc") and cut to
 * `limit`. `site` is this site, or undefined when it failed to load.
 */
export const getProfileSiteEvents = async ({
  slug,
  filter = {},
  limit,
}: {
  slug: string;
  filter?: ProfileEventsFilter;
  limit: number;
}): Promise<{ site?: Site; items: Array<SiteEvent> }> => {
  const [{ data: events }, { data: site }] = await Promise.all([
    getProfileEvents({ slug, limit, ...filter }),
    getSite(),
  ]);

  if (!site) {
    return { items: [] };
  }

  const linkedSiteKeys = parseLinkedSiteKeys(
    site.settings?.publicSite?.template?.config?.linkedSiteKeys,
  );
  const linked = linkedSiteKeys.includes(slug)
    ? await getLinkedEvents([slug], { limit, ...filter })
    : [];

  const own = (events?.records ?? []).map((event) => ({ event, site }));

  if (!linked.length) {
    return { site, items: own };
  }

  const sign = filter.dir === "desc" ? -1 : 1;
  const start = ({ event }: SiteEvent) =>
    event.startDate ? Date.parse(event.startDate) : Infinity;

  return {
    site,
    items: [...own, ...linked]
      // Undated events last either way.
      .sort((a, b) =>
        start(a) === start(b)
          ? 0
          : start(a) === Infinity
            ? 1
            : start(b) === Infinity
              ? -1
              : sign * (start(a) - start(b)),
      )
      .slice(0, limit),
  };
};
