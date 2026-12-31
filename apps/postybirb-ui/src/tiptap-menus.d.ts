// Types for the subpath export, which `moduleResolution: node` cannot see.
// Keep this out of tsconfig `paths`: Vite would resolve the import to a .d.ts.
declare module '@tiptap/react/menus' {
  export * from '@tiptap/react/dist/menus';
}
