import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SeriesDetail } from "@/components/series/SeriesDetail";
import { getSeries } from "@/lib/content/catalog";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const series = await getSeries((await params).slug);
  return series ? { title: series.title, description: series.description } : {};
}

export default async function SeriesPage({ params }: Props) {
  const { slug } = await params;
  if (!(await getSeries(slug))) notFound();
  return <SeriesDetail slug={slug} />;
}
