/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-7b16fee0'], (function (workbox) { 'use strict';

  self.addEventListener('message', event => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
      self.skipWaiting();
    }
  });

  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.png",
    "revision": "ce56a5d5a5ebc21b36f00c9acc436d02"
  }, {
    "url": "pwa-512x512.png",
    "revision": "36ac3d53e229dd903514c617daa4ad4d"
  }, {
    "url": "pwa-192x192.png",
    "revision": "7274e2be600afaa1fd6a9f700e2d0a9c"
  }, {
    "url": "index.html",
    "revision": "6e94052772a08d2d64a819346ac6a752"
  }, {
    "url": "icon.svg",
    "revision": "87fe5f8f55093e87fb10317dc637035f"
  }, {
    "url": "favicon.png",
    "revision": "d82943302e5789e132072e49dba6ef38"
  }, {
    "url": "favicon.ico",
    "revision": "270ffe1191afb90091de24de11a9bc60"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "07ce98421d8b1751d09136d20517d5de"
  }, {
    "url": "assets/web-DE4nxeFE.js",
    "revision": null
  }, {
    "url": "assets/web-BeRHAxWR.js",
    "revision": null
  }, {
    "url": "assets/native-DVt3R35j.js",
    "revision": null
  }, {
    "url": "assets/index-DoHLKX2e.js",
    "revision": null
  }, {
    "url": "assets/index-8EaTTKEY.css",
    "revision": null
  }, {
    "url": "assets/dist-DHjjB8zm.js",
    "revision": null
  }, {
    "url": "assets/base-DlQ631jP.js",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "07ce98421d8b1751d09136d20517d5de"
  }, {
    "url": "favicon.png",
    "revision": "d82943302e5789e132072e49dba6ef38"
  }, {
    "url": "icon.svg",
    "revision": "87fe5f8f55093e87fb10317dc637035f"
  }, {
    "url": "pwa-192x192.png",
    "revision": "7274e2be600afaa1fd6a9f700e2d0a9c"
  }, {
    "url": "pwa-512x512.png",
    "revision": "36ac3d53e229dd903514c617daa4ad4d"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "ce56a5d5a5ebc21b36f00c9acc436d02"
  }, {
    "url": "manifest.webmanifest",
    "revision": "317e76646982d77e3cbc15d51a14d394"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html"), {
    denylist: [/^\/api\//]
  }));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
