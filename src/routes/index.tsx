import { createFileRoute } from "@tanstack/react-router";
import { BahaApp } from "../components/BahaApp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Features board | Baha" },
      { name: "description", content: "Baha — Product planning. On your terms. An OpenWeb project." },
      { property: "og:title", content: "Baha — Product planning" },
      { property: "og:description", content: "Product planning. On your terms. An OpenWeb project." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  ssr: false,
  component: BahaApp,
});
