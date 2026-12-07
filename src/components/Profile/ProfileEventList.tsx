import { connection } from "next/server";

import { EventsList, ListEvent, findNextEventId } from "@/components/EventList";
import { ScrollToHash } from "@/components/ScrollToHash";
import { EventListSkeleton } from "@/components/Skeletons";
import { Skeleton } from "@/components/ui/Input/Skeleton";

import {
  type ProfileEventsFilter,
  getProfileSiteEvents,
  keyOf,
} from "./profileEvents";

export const ProfileEventList = async ({
  header,
  slug,
  filter,
  id,
  rowClassName,
  highlightNext = true,
}: {
  /** Leave out for a bare list, as the profile listing sections draw it. */
  header?: string;
  slug: string;
  /** For linking straight to this list, e.g. #past-events. */
  id?: string;
  /** Passed to each row, e.g. to tighten the spacing between events. */
  rowClassName?: string;
  /** Draw the next upcoming event in the highlight colour. */
  highlightNext?: boolean;
  filter?: ProfileEventsFilter;
}) => {
  await connection();

  // This site's events for the profile, plus a linked site's own when the
  // profile is that site's act (see getProfileSiteEvents).
  const { site, items } = await getProfileSiteEvents({
    slug,
    filter,
    limit: 60,
  });

  if (!site) {
    return null;
  }

  const nextEventId = highlightNext
    ? findNextEventId(items.map(({ event }) => event))
    : undefined;

  return items.length ? (
    // Linked to as #<id>: the scroll margin lands the header clear of the
    // sticky site header (72px tall on mobile, 48px from sm up).
    <div id={id} className="flex scroll-mt-20 flex-col gap-6 sm:scroll-mt-12">
      {id ? <ScrollToHash id={id} /> : null}
      {header ? (
        <h2 className="m-0 py-0 text-sm text-primary">{header}</h2>
      ) : null}
      <EventsList>
        {items.map((item) => (
          // Each event dated in its own site's time zone, and a linked
          // site's events name their venue even when it's that site's
          // default.
          <ListEvent
            isNext={item.event.id === nextEventId}
            key={keyOf(item)}
            event={item.event}
            site={item.site}
            showDefaultLocation={item.site.id !== site.id}
            className={rowClassName}
          />
        ))}
      </EventsList>
    </div>
  ) : null;
};

export const ProfileEventListSkeleton = ({
  numElements = 2,
}: {
  numElements?: number;
}) => {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-3 w-1/4" />
      <EventListSkeleton rows={numElements} />
    </div>
  );
};
