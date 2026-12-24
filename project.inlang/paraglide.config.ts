import { resolve } from "node:path";

export default {
  outdir: resolve("shared/paraglide"),
  strategy: ["cookie", "baseLocale"],
  cookieName: "daypedia_language",
  emitTsDeclarations: true,
  outputStructure: "message-modules",
};
