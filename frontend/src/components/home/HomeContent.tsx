"use client";

import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { tourApi } from "@/lib/api";
import { getUniqueLocations } from "@/lib/utils";
import type { Tour, TourFilters } from "@/types";
import HeroSearch from "./HeroSearch";
import TourList from "./TourList";
import ContactBanner from "./ContactBanner";
import WhyTurino from "./WhyTurino";

interface HomeContentProps {
  initialTours: Tour[];
}

export default function HomeContent({ initialTours }: HomeContentProps) {
  const searchParams = useSearchParams();

  const filters: TourFilters = {
    originId: searchParams.get("originId") || undefined,
    destinationId: searchParams.get("destinationId") || undefined,
    startDate: searchParams.get("startDate") || undefined,
    endDate: searchParams.get("endDate") || undefined,
  };

  const hasFilters = Object.values(filters).some(Boolean);

  const { data, isError } = useQuery({
    queryKey: ["tours", filters],
    queryFn: async () => {
      const { data } = await tourApi.getAll(filters);
      return data;
    },
    placeholderData: !hasFilters ? initialTours : undefined,
  });

  const tours =
    data ?? (isError || !hasFilters ? initialTours : []);

  const { origins, destinations } = getUniqueLocations(initialTours);

  return (
    <>
      <HeroSearch origins={origins} destinations={destinations} />
      <TourList tours={tours} hasFilters={hasFilters} />
      <ContactBanner />
      <WhyTurino />
    </>
  );
}
