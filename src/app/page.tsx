import AirAwareApp from "@/components/AirAwareApp";
import { buildDemoAirQualitySnapshot, DEMO_LOCATIONS } from "@/lib/demo-data";

export default function HomePage() {
  const initialSnapshot = buildDemoAirQualitySnapshot(
    DEMO_LOCATIONS[0],
    "Initial baseline while connecting to live Open-Meteo feed"
  );
  return <AirAwareApp initialSnapshot={initialSnapshot} />;
}
