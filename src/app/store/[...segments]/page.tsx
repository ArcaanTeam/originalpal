import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import CommerceScreenLoading from "@/lib/presentation/ui/features/commerce/CommerceScreenLoading";
import { storeLegacyDestination } from "@/lib/presentation/ui/features/commerce/storeLegacyDestination";

type RouteProps = {
  params: Promise<{ segments: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function StoreRouteContent({ params, searchParams }: RouteProps) {
  const [{ segments }, query] = await Promise.all([params, searchParams]);
  const destination = storeLegacyDestination(segments, query);
  if (destination) redirect(destination);
  return notFound();
}

export default function StoreRoute(props: RouteProps) {
  return (
    <Suspense fallback={<CommerceScreenLoading area="store" />}>
      <StoreRouteContent {...props} />
    </Suspense>
  );
}
