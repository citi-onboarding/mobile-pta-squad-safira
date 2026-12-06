import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

test("renders the Expo Router stylesheet and client script in the web document", () => {
  const source = readFileSync(
    new URL("../../src/app/+html.tsx", import.meta.url),
    "utf8",
  );
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.CommonJS,
    },
  });
  const require = createRequire(import.meta.url);
  const exports = {};
  const router = {
    ScrollViewStyleReset: () => null,
    useServerDocumentContext: () => ({
      headNodes: createElement("link", {
        rel: "stylesheet",
        href: "/app.css",
      }),
      bodyNodes: createElement("script", { defer: true, src: "/app.js" }),
    }),
  };
  new Function("exports", "require", outputText)(exports, (id) =>
    id === "expo-router/html" ? router : require(id),
  );

  const html = renderToStaticMarkup(
    createElement(exports.default, null, createElement("main")),
  );

  assert.match(
    html,
    /<head>.*<link rel="stylesheet" href="\/app\.css"\/>.*<\/head>/s,
  );
  assert.match(
    html,
    /<body>.*<main><\/main>.*<script defer="" src="\/app\.js"><\/script>.*<\/body>/s,
  );
});
