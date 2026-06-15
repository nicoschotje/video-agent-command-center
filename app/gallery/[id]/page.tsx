import { VideoDetailPage } from "@/components/video-detail-page";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function VideoPage({ params }: PageProps) {
  const { id } = await params;

  return <VideoDetailPage videoId={id} />;
}
