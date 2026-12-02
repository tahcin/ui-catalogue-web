import { Suspense } from "react";
import DesignsView from "@/components/DesignsView";

export default function Page() {
  return (
    <Suspense fallback={<div className="loading" />}>
      <DesignsView />
    </Suspense>
  );
}
