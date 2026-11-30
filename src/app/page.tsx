import { GroundStrip } from "@/components/game/GroundStrip";
import { HomeHero } from "@/components/game/HomeHero";
import { strings } from "@/content/strings.es-CL";

export default function HomePage() {
  return (
    <main className="relative flex min-h-dvh flex-1 flex-col overflow-hidden bg-gradient-to-b from-sky-top to-sky-bottom">
      <h1 className="pt-8 text-center text-5xl font-black tracking-tight text-screen drop-shadow-[0_3px_0_rgba(255,255,255,0.7)]">
        {strings.app.title}
      </h1>
      <div className="flex flex-1 items-center justify-center pb-32">
        <HomeHero />
      </div>
      <GroundStrip className="absolute inset-x-0 bottom-0 h-32" />
    </main>
  );
}
