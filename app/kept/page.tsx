import type { Metadata } from "next";
import { Suspense } from "react";
import KeptView from "@/components/KeptView";

export const metadata: Metadata = { title: "Kept · Commonplace" };

export default function Page() {
  return (
    <Suspense fallback={<div className="loading" />}>
      <KeptView />
    </Suspense>
  );
}
