// Shared setup for tests that need a WebGLCanvas on top of the mock GL context.

import './env.js';
import { env, resetWindow } from './env.js';
import { init } from 'froxel-math';
import { WebGLCanvas } from '../../src/main.js';

/**
 * Registers mocha hooks that load froxel-math once and dispose every canvas created with `create()` after each test.
 * @returns {{ create: (options?: object) => { wgl: WebGLCanvas, gl: object } }}
 */
export function useCanvas ()
{
    const created = [];

    before(async () => {
        await init();
    });

    afterEach(() => {
        for (const wgl of created.splice(0))
            wgl.dispose();
        resetWindow();
    });

    return {
        create (options = null) {
            // init() logs the GL version on every canvas, keep it out of the test output.
            const log = console.log;
            console.log = () => { };
            let wgl;
            try { wgl = new WebGLCanvas(options); }
            finally { console.log = log; }
            created.push(wgl);
            const gl = env.lastGL;
            // Keep what init() sent to GL, then start each test with an empty call log.
            gl.mock.initCalls = gl.mock.calls.slice();
            gl.mock.reset();
            return { wgl, gl };
        },
    };
}
