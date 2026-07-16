import peerDepsExternal from "rollup-plugin-peer-deps-external";
import resolve from "@rollup/plugin-node-resolve";
import commonjs from "@rollup/plugin-commonjs";
import typescript from "@rollup/plugin-typescript";
import babel from "@rollup/plugin-babel";
import terser from "@rollup/plugin-terser";
import dts from "rollup-plugin-dts";

const extensions = [".js", ".jsx", ".ts", ".tsx"];

const basePlugins = [
  peerDepsExternal(),
  resolve({ extensions }),
  commonjs(),
  typescript({ tsconfig: "./tsconfig.json" }),
  babel({
    babelHelpers: "bundled",
    presets: [
      ["@babel/preset-env", { targets: "last 2 versions" }],
      ["@babel/preset-react", { runtime: "classic" }],
      "@babel/preset-typescript",
    ],
    extensions,
    exclude: "node_modules/**",
  }),
  terser(),
];

export default [
  // 1. Bundle main code
  {
    input: "src/index.ts",
    output: [
      {
        dir: "dist",
        format: "esm",
        sourcemap: true,
        preserveModules: true,
        entryFileNames: "[name].js",
      },
    ],
    plugins: basePlugins,
    external: [
      "react",
      "react-native",
      "react-native-app-auth",
      "@react-native-async-storage/async-storage",
      "expo-auth-session",
      "expo-secure-store",
      "expo-web-browser",
      "expo-crypto",
    ],
  },

  // 2. Bundle types
  {
    input: "./dist/types/index.d.ts",
    output: [{ file: "./dist/index.d.ts", format: "es" }],
    plugins: [dts()],
  },
];
