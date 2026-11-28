import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "404",
  robots: { index: false, follow: true },
};

/**
 * v1: an unknown URL (e.g. an old /lab link) lands on the contact card the root
 * layout already renders, instead of Next's unstyled default 404 block.
 */
export default function NotFound() {
  return null;
}
