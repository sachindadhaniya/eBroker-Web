import React from 'react';
import Link from 'next/link';
import { HiMiniSlash } from 'react-icons/hi2';

export default function Breadcrumb({ items = [] }) {
  if (!items || items.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="my-2">
      <ol className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-gray-600">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          const label = item.name || item.label || '';
          const href = item.href || item.url || '#';

          return (
            <li key={index} className="flex items-center gap-1.5">
              {index > 0 && (
                <HiMiniSlash className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" aria-hidden="true" />
              )}
              {isLast ? (
                <span className="font-semibold text-gray-900 truncate max-w-xs sm:max-w-md" aria-current="page">
                  {label}
                </span>
              ) : (
                <Link
                  href={href}
                  className="transition-colors hover:text-primary hover:underline truncate max-w-xs"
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

