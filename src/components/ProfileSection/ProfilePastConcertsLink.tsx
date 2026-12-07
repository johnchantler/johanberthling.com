import { getTranslations } from "next-intl/server";

import { Link } from "@/lib/i18n";

import { getProfileSiteEvents } from "@/components/Profile/profileEvents";

/**
 * "/ past concerts": the past events list on the profile's own page. Only
 * drawn when there is at least one past event for it to show, using the same
 * filter that list does (events that started before now), linked site's
 * included.
 */
export const ProfilePastConcertsLink = async ({ slug }: { slug: string }) => {
  const [{ items }, t] = await Promise.all([
    getProfileSiteEvents({
      slug,
      filter: { lt: Date.now(), dir: "desc" },
      limit: 1,
    }),
    getTranslations("profiles"),
  ]);

  if (!items.length) {
    return null;
  }

  return (
    <span>
      <span aria-hidden className="opacity-30">
        /
      </span>{" "}
      <Link
        href={`/artists/${slug}#past-events`}
        className="hover:text-primary"
      >
        {t("past_concerts")}
      </Link>
    </span>
  );
};
