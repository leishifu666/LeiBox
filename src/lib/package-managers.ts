export const PACKAGE_MANAGERS = [
  { id: "npm", label: "npm", install: "npm install" },
  { id: "pnpm", label: "pnpm", install: "pnpm add" },
  { id: "yarn", label: "yarn", install: "yarn add" },
  { id: "bun", label: "bun", install: "bun add" },
] as const;
