import Link from "next/link";
import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";

const BuildersAgenciesSection = ({
  title,
  translated_title,
  data = [],
  type,
}) => {
  if (!Array.isArray(data) || data.length === 0) return null;

  const isBuilders = type === "builders_list_section";
  const heading = translated_title || title || (isBuilders ? "Builders & Developers" : "Real Estate Agencies");
  const seeAllHref = isBuilders ? "/developers" : "/agencies";

  return (
    <section className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-foreground">{heading}</h2>
        <Link
          href={seeAllHref}
          className="text-sm font-semibold text-primary hover:underline"
        >
          View All
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {data.slice(0, 8).map((item) => {
          const name = isBuilders ? item.company_name : item.name;
          const href = isBuilders ? `/developer/${item.slug}` : `/agency/${item.slug}`;
          const subtitle = isBuilders
            ? `${(item.completed_projects_count || 0) + (item.ongoing_projects_count || 0)} Projects`
            : `${item.properties_count || 0} Properties · ${item.agents_count || 0} Agents`;

          return (
            <Link
              key={item.id}
              href={href}
              className="flex items-center gap-3 p-4 rounded-xl border border-border bg-card hover:shadow-md transition-shadow"
            >
              <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-muted flex items-center justify-center">
                <ImageWithPlaceholder
                  src={item.logo}
                  alt={name || "Logo"}
                  width={48}
                  height={48}
                  className="w-12 h-12 object-cover"
                />
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-sm text-foreground truncate">{name}</div>
                <div className="text-xs text-muted-foreground mt-0.5 truncate">{subtitle}</div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
};

export default BuildersAgenciesSection;
