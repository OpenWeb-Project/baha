import { createFileRoute } from "@tanstack/react-router";
import { BahaApp } from "../components/BahaApp";

// The Baha workspace manages its own sub-paths (/features/..., /ideas/..., etc.).
export const Route = createFileRoute("/$")({
  head: () => ({
    meta: [
      { title: "Product workspace | Baha" },
      { name: "description", content: "Baha — Product planning. On your terms." },
      { property: "og:title", content: "Baha" },
      { property: "og:description", content: "Product planning. On your terms. An OpenWeb project." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  ssr: false,
  component: BahaApp,
});
