declare module 'virtual:vn-legacy' {
  const loadLegacy: () => import('./types').Legacy;
  export default loadLegacy;
}
