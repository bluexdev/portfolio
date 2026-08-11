"use client";

import Link from "next/link";
import type { ComponentProps, MouseEvent, ReactNode } from "react";
import { portfolioTrack } from "@/lib/analytics";
import type { PortfolioEventMap, PortfolioEventName } from "@/lib/analyticsEvents";

type AnchorProps = Omit<ComponentProps<"a">, "href" | "onClick">;
type LinkProps = Omit<ComponentProps<typeof Link>, "href" | "onClick">;

type AnalyticsLinkProps<N extends PortfolioEventName> = (AnchorProps | LinkProps) & {
  href: string;
  event: N;
  eventProps: PortfolioEventMap[N];
  children: ReactNode;
  useNextLink?: boolean;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
};

export default function AnalyticsLink<N extends PortfolioEventName>({
  href,
  event,
  eventProps,
  children,
  useNextLink = false,
  onClick,
  ...props
}: AnalyticsLinkProps<N>) {
  const handleClick = (clickEvent: MouseEvent<HTMLAnchorElement>) => {
    portfolioTrack(event, eventProps);
    onClick?.(clickEvent);
  };

  if (useNextLink) {
    return (
      <Link href={href} onClick={handleClick} {...(props as LinkProps)}>
        {children}
      </Link>
    );
  }

  return (
    <a href={href} onClick={handleClick} {...(props as AnchorProps)}>
      {children}
    </a>
  );
}
