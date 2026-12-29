'use strict';
/* Offline support is an extra: any failure leaves the online app untouched. */
if(window.navigator?.serviceWorker&&window.isSecureContext)window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{}));
