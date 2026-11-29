import { withNativeFederation } from '@angular-architects/native-federation/config';

export default withNativeFederation({
  name: 'mfe1',
  exposes: {
    './Component': './projects/mfe1/src/app/app.ts',
  },

  // The shell's import map resolves these imports at runtime.
  externals: [
    '@angular/common',
    '@angular/core',
    '@angular/platform-browser',
    '@angular/router',
    '@mf-tutorial/shared-service',
    'rxjs',
    'tslib',
  ],
  features: {
    denseChunking: true,
    strictImports: true,
  },
});
