"use client";
import ImageWithPlaceholder from "@/components/image-with-placeholder/ImageWithPlaceholder";

// Approximates the unfurled card chat apps show when the listing URL is shared
const PreviewLinkCard = ({ url, title, description, image, imageAlt }) => (
  <div className="flex w-full max-w-sm flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card">
    <ImageWithPlaceholder
      src={image}
      alt={imageAlt}
      width={600}
      height={315}
      className="aspect-video w-full object-cover"
    />
    <div className="flex flex-col gap-1 border-t border-border p-3">
      {url && <span className="truncate text-xs text-muted-foreground">{url}</span>}
      {title && <h4 className="line-clamp-2 break-words text-sm font-semibold text-foreground sm:text-base">{title}</h4>}
      {description && <p className="line-clamp-2 break-words text-xs text-muted-foreground sm:text-sm">{description}</p>}
    </div>
  </div>
);

export default PreviewLinkCard;
