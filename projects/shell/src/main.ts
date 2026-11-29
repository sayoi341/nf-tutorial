import { initFederation } from '@angular-architects/native-federation';

initFederation(new URL('federation.manifest.json', document.baseURI).href, {
  hostRemoteEntry: { url: new URL('remoteEntry.json', document.baseURI).href },
})
  .catch((err) => console.error(err))
  .then((_) => import('./bootstrap'))
  .catch((err) => console.error(err));
