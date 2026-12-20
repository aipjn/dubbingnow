"use client";
import { track } from "@/lib/analytics";

import type { MouseEvent, ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  hasDubbingTool,
  useFixedDubbingFixture,
  workbenchHref,
} from "@/lib/workbench-mode";

function closeNavigation(event: MouseEvent<HTMLAnchorElement>) {
  const disclosure = event.currentTarget.closest("details");
  if (disclosure) disclosure.open = false;
}

export function HomeLink() {
  return (
    <Link href="/" onClick={closeNavigation}>
      Home
    </Link>
  );
}

export function DubbingStartLink({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const fixedFixture = useFixedDubbingFixture();
  const href = hasDubbingTool(pathname)
    ? "#dubbing-tool"
    : `${workbenchHref("/", fixedFixture)}#dubbing-tool`;
  return (
    <Link
      className={className}
      href={href}
      onClick={(event) => {
        track("start_dubbing_clicked");
        closeNavigation(event);
      }}
    >
      {children}
    </Link>
  );
}
