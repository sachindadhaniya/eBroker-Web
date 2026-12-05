import React from 'react';
import Link from 'next/link';
import { HiMiniSlash } from 'react-icons/hi2';

export default function Breadcrumb({ items = [] }) {
  if (!items || items.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="my-2">
      <ol className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-muted-foreground">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          const label = item.name || item.label || '';
          const href = item.href || item.url || '#';

          return (
            <li key={index} className="flex items-center gap-1.5">
              {index > 0 && (
                <HiMiniSlash className="h-3.5 w-3.5 text-muted-foreground/70 flex-shrink-0 rtl:rotate-180" aria-hidden="true" />
              )}
              {isLast ? (
                <span className="font-semibold text-foreground truncate max-w-xs sm:max-w-md" aria-current="page">
                  {label}
                </span>
              ) : (
                <Link
                  href={href}
                  className="rounded-md px-1 py-0.5 transition-colors hover:text-primary hover:underline truncate max-w-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

