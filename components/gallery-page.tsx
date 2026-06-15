"use client";

import Link from "next/link";
import Image from "next/image";
import { AppShell } from "./app-shell";
import { StatusPill } from "./status-pill";
import { useCommandCenterState } from "@/lib/use-command-center-state";

export function GalleryPage() {
  const { jobs, notice } = useCommandCenterState();

  return (
    <AppShell>
      <header className="page-header">
        <div>
          <h1>Video Gallery</h1>
          <p>Mock jobs appear here after prompt approval and mock generation.</p>
        </div>
        <StatusPill status="mock" />
      </header>
      <section className="notice-bar" aria-live="polite">
        {notice}
      </section>
      <section className="gallery-grid">
        {jobs.map((job) => (
          <Link className="gallery-card" href={`/gallery/${job.id}`} key={job.id}>
            <Image src={job.thumbnailUrl} width={900} height={560} alt="" />
            <div>
              <StatusPill status={job.status} />
              <h2>{job.title}</h2>
              <p>
                {job.provider} · {job.durationSeconds}s · {new Date(job.createdAt).toLocaleString()}
              </p>
            </div>
          </Link>
        ))}
      </section>
    </AppShell>
  );
}
