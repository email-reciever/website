import { load } from "cheerio";
import type { Adapter } from "../types";
import { html2md } from "../utils/html2md";

const startKeyWord = [/Chris Brandrick, your editor/, /#\d+ — /, /#​(\d+) —/];
const stopKeyWord = ["Change your email address", "Cancel your subscription"];

export const javascriptweekly: Adapter = (_text, html) => {
  const { md } = html2md(html);
  // slice content from the main things to sports
  const startIndex = Math.max(...startKeyWord.map((v) => md.match(v)?.index ?? 0), 0);
  const foundEnd = Math.max(...stopKeyWord.map((v) => md.indexOf(`[${v}`)));
  // RSS issues no longer contain the unsubscribe markers the email had.
  // Cutting to -1/0 produced empty posts, so fall back to the full issue.
  const endIndex = foundEnd > startIndex ? foundEnd : md.length;
  const blogContent = md.slice(startIndex, endIndex);

  const $ = load(html, null, false);
  let origin_url: string | undefined;

  $("td  p > a").each((_index, element) => {
    if ($(element).text().toLocaleLowerCase() === "read on the web" && !origin_url) {
      origin_url = element.attribs.href;
    }
  });

  return {
    blogContent,
    origin_url,
  };
};
