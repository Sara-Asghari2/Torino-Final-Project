import { Suspense } from "react";
import { fetchToursServer } from "@/lib/api";
import HomeContent from "@/components/home/HomeContent";

export default async function HomePage() {
  const initialTours = await fetchToursServer();

  return (
    <Suspense fallback={<div style={{ padding: 48, textAlign: "center" }}>در حال بارگذاری...</div>}>
      <HomeContent initialTours={initialTours} />
    </Suspense>
  );
}
