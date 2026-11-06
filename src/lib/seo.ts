export const seo = (title: string, description: string) => ({
  meta: [
    { title: `${title} — CareBridge AI` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} — CareBridge AI` },
    { property: "og:description", content: description },
  ],
});
