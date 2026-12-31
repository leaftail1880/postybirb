// @ts-nocheck
// @atproto/api (>=0.19) and some of its dependencies are ESM-only and export
// nothing under the "require" condition Jest uses. Resolve those with "import";
// SWC then transpiles them to CommonJS.
const nxResolver = require('@nx/jest/plugins/resolver');

const esmOnly = /^(@atproto(-labs)?\/|multiformats|await-lock)/;

module.exports = (path, options) =>
  esmOnly.test(path)
    ? options.defaultResolver(path, {
        ...options,
        conditions: ['node', 'import', 'default'],
      })
    : nxResolver(path, options);
