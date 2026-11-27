import AirAwareApp from "@/components/AirAwareApp";
import { DEMO_LOCATIONS } from "@/lib/demo-data";
import { fetchAirQualitySnapshot } from "@/lib/environmental-service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const initialSnapshot = await fetchAirQualitySnapshot(DEMO_LOCATIONS[0], false);
  return <AirAwareApp initialSnapshot={initialSnapshot} />;
}
