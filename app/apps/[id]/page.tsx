import type { Metadata } from "next";
import { Suspense } from "react";
import { readFileSync } from "node:fs";
import path from "node:path";
import AppView from "@/components/AppView";

type RawApp = [string, string, string, number, string[], string[], string];
const apps = (): RawApp[] => JSON.parse(readFileSync(path.join(process.cwd(), "public/data/apps.json"), "utf8"));

export function generateStaticParams() {
  return apps().map((a) => ({ id: a[0] }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const a = apps().find((x) => x[0] === id);
  return { title: a ? `${a[1]} · Commonplace` : "Commonplace" };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Suspense fallback={<div className="loading" />}>
      <AppView id={id} />
    </Suspense>
  );
}
