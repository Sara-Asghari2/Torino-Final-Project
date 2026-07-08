import { notFound } from "next/navigation";
import { fetchTourServer } from "@/lib/api";
import TourDetailView from "@/components/tour/TourDetailView";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function TourPage({ params }: Props) {
  const { id } = await params;
  const tour = await fetchTourServer(id);

  if (!tour) notFound();

  return <TourDetailView tour={tour} />;
}
