import HomeScreen from "@/app/HomeScreen";

export const revalidate = 60;

export default async function Home() {
  return <HomeScreen locale="es" />;
}
