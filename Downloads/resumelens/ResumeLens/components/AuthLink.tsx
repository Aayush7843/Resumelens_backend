"use client";

import Link from "next/link";
import { useWorkspace } from "@/hooks/useWorkspace";

interface AuthLinkProps {
  href: string;
  className?: string;
  children: React.ReactNode;
}

export function AuthLink({ href, className, children }: AuthLinkProps) {
  const { isHydrated, isAuthenticated } = useWorkspace();

  const resolvedHref =
    isHydrated && isAuthenticated
      ? href
      : `/login?redirect=${encodeURIComponent(href)}`;

  return (
    <Link href={resolvedHref} className={className}>
      {children}
    </Link>
  );
}
