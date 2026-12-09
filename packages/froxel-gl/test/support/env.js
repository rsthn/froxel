// Fake browser globals for WebGLCanvas: `document`, window size/pixel ratio and `Image`.
// Imported for its side effects before any test touches the library.

import { createMockGL } from './mock-gl.js';

export const env = {
    /** When false, getContext('webgl2') returns null, as on a browser without WebGL2. */
    webgl2: true,
    /** Mock GL context of the last canvas created. */
    lastGL: null,
    /** Every Image created through `new Image()`. */
    images: [],
};

function createCanvasElement ()
{
    return {
        width: 300,
        height: 150,
        style: { },
        getContext (type) {
            if (type !== 'webgl2' || !env.webgl2) return null;
            return env.lastGL = createMockGL();
        },
    };
}

globalThis.document = {
    body: { style: { } },
    createElement: (tag) => {
        if (tag !== 'canvas') throw new Error('Unexpected element: ' + tag);
        return createCanvasElement();
    },
};

globalThis.innerWidth = 1280;
globalThis.innerHeight = 720;
globalThis.devicePixelRatio = 1;

globalThis.Image = class Image {
    constructor () {
        this.crossOrigin = null;
        this.width = 64;
        this.height = 32;
        this.onload = null;
        this.onerror = null;
        env.images.push(this);
    }
    set src (url) {
        this._src = url;
        // Record what crossOrigin was when loading started, like a browser would use it.
        this.crossOriginAtLoad = this.crossOrigin;
        queueMicrotask(() => url.includes('missing') ? this.onerror?.() : this.onload?.());
    }
    get src () { return this._src; }
};

/** Resets the window to a 1280x720 landscape screen with a pixel ratio of 1. */
export function resetWindow ()
{
    globalThis.innerWidth = 1280;
    globalThis.innerHeight = 720;
    globalThis.devicePixelRatio = 1;
    env.webgl2 = true;
}
