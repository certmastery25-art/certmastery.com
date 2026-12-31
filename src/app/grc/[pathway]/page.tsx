import type { Metadata } from "next";
import { PathwayView, getPathway } from "@/components/nse/pathway-view";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ pathway: string }> }): Promise<Metadata> {
  const pathway = await getPathway("GRC", (await params).pathway);
  if (!pathway) return { title: "GRC" };
  return {
    title: "GRC practice questions and exams",
    description: pathway.summary,
    alternates: { canonical: `/grc/${pathway.slug}` },
  };
}

export default async function GrcPathwayPage({ params }: { params: Promise<{ pathway: string }> }) {
  return <PathwayView programme="GRC" slug={(await params).pathway} />;
}
