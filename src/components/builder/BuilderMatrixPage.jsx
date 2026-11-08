"use client";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import PortalInventory from "@/components/portal/PortalInventory";
import { portalGet, portalError } from "@/api/portalApi";
export default function BuilderMatrixPage() {
  const token = useSelector((s) => s.User?.jwtToken);
  const userId = useSelector((s) => s.User?.data?.id);
  const query = useQuery({
    queryKey: ["builderProjects", userId],
    queryFn: () => portalGet("builder-team/dashboard"),
    enabled: Boolean(token),
    retry: false,
  });
  if (!token) return <p>Sign in to view project inventory.</p>;
  if (query.isPending) return <p role="status">Loading projects�</p>;
  if (query.isError)
    return (
      <p role="alert" className="text-red-600">
        {portalError(query.error)}{" "}
        <button onClick={() => query.refetch()} className="underline">
          Retry
        </button>
      </p>
    );
  return (
    <div className="rounded-xl border bg-white p-6">
      <PortalInventory
        role="builder"
        projects={query.data?.assigned_projects || []}
        canHold={query.data?.capabilities?.hold_units !== false}
      />
    </div>
  );
}
