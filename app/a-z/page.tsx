import type { Metadata } from "next";
import { Suspense } from "react";
import IndexView from "@/components/IndexView";

export const metadata: Metadata = { title: "Index · Commonplace" };

export default function Page() {
  return (
    <Suspense fallback={<div className="loading" />}>
      <IndexView />
    </Suspense>
  );
}
