import { Suspense } from "react";
import { SiteNavbar } from "@/components/SiteNavbar";
import { SiteFooter } from "@/components/SiteFooter";
import { PracticeCatalogClient } from "@/components/PracticeCatalogClient";
import { getAllPublicPrompts } from "@/data/prompts-server";

export default function PracticePage() {
  const prompts = getAllPublicPrompts();

  return (
    <div className="min-h-screen ns-app-canvas">
      <div className="pt-1">
        <SiteNavbar activePath="/practice" />
      </div>
      <Suspense
        fallback={
          <div className="mx-auto max-w-[1200px] px-4 py-20 text-center text-sm text-slate-500">
            Loading prompt bank...
          </div>
        }
      >
        <PracticeCatalogClient prompts={prompts} />
      </Suspense>
      <SiteFooter />
    </div>
  );
}
