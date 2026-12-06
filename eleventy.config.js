import markdownIt from "markdown-it";

const md = markdownIt({ html: true, typographer: true });

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/static": "/" });
  eleventyConfig.addPassthroughCopy("src/media");

  // Text fields edited in Pages CMS can use simple formatting (bold, links, paragraphs).
  eleventyConfig.addFilter("md", (s) => (s ? md.render(String(s)) : ""));
  eleventyConfig.addFilter("mdInline", (s) => (s ? md.renderInline(String(s)) : ""));
  eleventyConfig.addFilter("year", () => new Date().getFullYear());
  eleventyConfig.addFilter("pad", (n) => String(n).padStart(2, "0"));
  eleventyConfig.addFilter("vimeoId", (s) => (String(s || "").match(/(\d{6,})/) || [])[1] || "");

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
