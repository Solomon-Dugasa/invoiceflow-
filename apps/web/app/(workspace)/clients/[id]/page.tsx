import type { Metadata } from "next";
import { ClientDetailView } from "@/components/clients/ClientDetailView";

export const metadata: Metadata = {
  title: "Client",
};

type ClientDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ClientDetailPage({ params }: ClientDetailPageProps) {
  const { id } = await params;

  return <ClientDetailView clientId={id} />;
}
