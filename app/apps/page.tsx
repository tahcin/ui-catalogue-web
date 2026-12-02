import type { Metadata } from "next";
import { Suspense } from "react";
import AppsView from "@/components/AppsView";

export const metadata: Metadata = { title: "Apps · Commonplace" };

export default function Page() {
  return (
    <Suspense fallback={<div className="loading" />}>
      <AppsView />
    </Suspense>
  );
}
