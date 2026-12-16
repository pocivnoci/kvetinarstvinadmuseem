import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/admin/ui";
import { WebEditor } from "@/components/admin/web/WebEditor";

export const metadata: Metadata = { title: "Web" };

export default function WebPage() {
  return (
    <Suspense fallback={<Loading />}>
      <WebEditor />
    </Suspense>
  );
}
