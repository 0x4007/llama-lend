import * as esbuild from "https://deno.land/x/esbuild@v0.20.2/mod.js";
import { denoPlugins } from "https://deno.land/x/esbuild_deno_loader@0.9.0/mod.ts";

const isWatch = Deno.args.includes("--watch") || Deno.args.includes("-w");

const ctx = await esbuild.context({
  entryPoints: ["src/main.ts"],
  outfile: "public/app.js",
  bundle: true,
  format: "esm",
  platform: "browser",
  target: ["es2020"],
  sourcemap: true,
  plugins: denoPlugins(),
  logLevel: "info",
});

if (isWatch) {
  await ctx.watch();
  console.log("esbuild: watching for changes...");
} else {
  await ctx.rebuild();
  await ctx.dispose();
}
