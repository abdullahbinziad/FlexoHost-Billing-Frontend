"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/contexts/ThemeContext";

interface StatusCardProps {
  title: string;
  children: ReactNode;
  action?: { label: string; href: string };
}

/** Full-page card with the logo, a short message and one action. */
export function StatusCard({ title, children, action }: StatusCardProps) {
  const { theme } = useTheme();
  const logo = theme === "dark" ? "FlexoHostHorizontalforDark" : "FlexoHostHorizontalforLight";

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-gray-900">
      <div className="w-full max-w-md">
        <Image
          src={`/img/company/${logo}.webp`}
          alt="FlexoHost Logo"
          width={200}
          height={50}
          className="mx-auto mb-8 h-12 w-auto object-contain"
          priority
        />
        <div className="rounded-lg border border-gray-200 bg-white p-8 text-center shadow-lg dark:border-gray-700 dark:bg-gray-800">
          <h1 className="mb-2 text-2xl font-bold text-gray-900 dark:text-gray-100">{title}</h1>
          <div className="text-gray-600 dark:text-gray-400">{children}</div>
          {action && (
            <Button asChild className="mt-6 w-full">
              <Link href={action.href}>{action.label}</Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
