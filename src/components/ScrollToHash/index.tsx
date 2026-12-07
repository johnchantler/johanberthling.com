"use client";

import { useEffect } from "react";

/**
 * Scrolls to the element with this id when the URL's hash names it.
 *
 * For targets that stream in after the page: the browser (or the router) looks
 * for the hash target once, on arrival, and when the target is still behind a
 * Suspense boundary it finds nothing and the page stays at the top. Rendered
 * alongside the target, this runs once the target is there. Its scroll margin
 * still applies, so the target lands clear of the sticky header.
 */
export const ScrollToHash = ({ id }: { id: string }) => {
  useEffect(() => {
    if (decodeURIComponent(window.location.hash.slice(1)) === id) {
      document.getElementById(id)?.scrollIntoView();
    }
  }, [id]);

  return null;
};
