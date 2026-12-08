import markdownIt from "markdown-it";

const md = markdownIt({ html: true, typographer: true });

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/static": "/" });
  eleventyConfig.addPassthroughCopy("src/media");

  // Text fields edited in Pages CMS can use simple formatting (bold, links, paragraphs).
  eleventyConfig.addFilter("md", (s) => (s ? md.render(String(s)) : ""));
  eleventyConfig.addFilter("mdInline", (s) => (s ? md.renderInline(String(s)) : ""));
  eleventyConfig.addFilter("year", () => new Date().getFullYear());
  // Friendly site name for an outside link, e.g. "YouTube" or "symphonyspace.org".
  eleventyConfig.addFilter("linkHost", (u) => {
    let h = "";
    try { h = new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; }
    const names = { "youtube.com": "YouTube", "youtu.be": "YouTube", "vimeo.com": "Vimeo", "nytimes.com": "The New York Times", "instagram.com": "Instagram" };
    return names[h] || h;
  });
  const buildId = Date.now().toString(36);
  eleventyConfig.addGlobalData("buildId", buildId);
  eleventyConfig.addFilter("pad", (n) => String(n).padStart(2, "0"));
  eleventyConfig.addFilter("vimeoId", (s) => (/vimeo\.com/.test(s || "") && (String(s).match(/(\d{6,})/) || [])[1]) || "");
  eleventyConfig.addFilter("youtubeId", (s) =>
    (String(s || "").match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/) || [])[1] || "");

  // Work entries, ordered by the "Order" number set in the editor (lowest first).
  eleventyConfig.addCollection("work", (api) =>
    api.getFilteredByGlob("src/work/*.md")
      .filter((p) => !p.data.hidden)
      .sort((a, b) => (a.data.order ?? 99) - (b.data.order ?? 99))
  );

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
