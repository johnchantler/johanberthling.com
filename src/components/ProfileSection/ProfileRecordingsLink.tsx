import { getPages } from "@venuecms/sdk-next";
import { getTranslations } from "next-intl/server";

import { Link } from "@/lib/i18n";

import { getProfileSiteProducts } from "@/components/Profile/profileProducts";
import { resolveProfileProductsHref } from "@/components/utils/pageHref";

/**
 * "/ recordings": the site's product listing page narrowed to this profile.
 * Only drawn when the profile has products (a linked site's included, see
 * getProfileSiteProducts) and the site has such a page to
 * send them to; it's found by type rather than slug, so renaming the page in
 * the CMS doesn't break the link.
 */
export const ProfileRecordingsLink = async ({ slug }: { slug: string }) => {
  const [{ products }, { data: pages }, t] = await Promise.all([
    getProfileSiteProducts({ slug, limit: 1 }),
    getPages(),
    getTranslations("profiles"),
  ]);

  const listingPage = pages?.records.find(
    (page) => page.type === "PRODUCTLIST",
  );

  if (!products.length || !listingPage) {
    return null;
  }

  return (
    <span>
      <span aria-hidden className="opacity-30">
        /
      </span>{" "}
      <Link
        href={resolveProfileProductsHref(listingPage, slug)}
        className="hover:text-primary"
      >
        {t("recordings")}
      </Link>
    </span>
  );
};
