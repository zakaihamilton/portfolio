"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type SiteFrameProps = {
  children: ReactNode;
  header: ReactNode;
  footer: ReactNode;
};

export function SiteFrame({ children, header, footer }: SiteFrameProps) {
  const pathname = usePathname();
  const isHirePage = pathname === "/hire";

  return (
    <>
      {isHirePage ? null : header}
      {children}
      {isHirePage ? null : footer}
    </>
  );
}
