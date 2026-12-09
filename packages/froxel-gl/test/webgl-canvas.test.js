import assert from 'node:assert/strict';
import { useCanvas } from './support/canvas.js';
import { env } from './support/env.js';
import { WebGLCanvas, Buffer } from '../src/main.js';

/** Sets the fake window size and pixel ratio. */
function setWindow (width, height, pixelRatio = 1)
{
    globalThis.innerWidth = width;
    globalThis.innerHeight = height;
    globalThis.devicePixelRatio = pixelRatio;
}

/** The parts of a canvas the resize logic decides. */
function layout (wgl)
{
    return {
        logical: [wgl.width, wgl.height],
        physical: [wgl.physWidth, wgl.physHeight],
        css: [wgl.element.style.width, wgl.element.style.height],
        scale: wgl.globalScale,
        flipped: wgl.isFlipped,
    };
}

describe('WebGLCanvas', () => {
    const canvas = useCanvas();

    describe('init', () => {
        it('throws when WebGL2 is not available', () => {
            env.webgl2 = false;
            assert.throws(() => new WebGLCanvas(), /WebGL2 is not supported/);
        });

        it('requires width and height when not fullscreen', () => {
            assert.throws(() => new WebGLCanvas({ fullscreen: false, width: 400, height: null }), /width` or `height` is missing/);
        });

        it('copies GL constants and binds GL functions onto the canvas', () => {
            const { wgl, gl } = canvas.create();
            assert.equal(wgl.BLEND, gl.BLEND);
            wgl.enable(wgl.BLEND);
            assert.deepEqual(gl.mock.callsTo('enable'), [[gl.BLEND]]);
        });

        it('renames createBuffer / createTexture / createVertexArray to gen*, keeping its own create* methods', () => {
            const { wgl } = canvas.create();
            assert.equal(wgl.genBuffer().kind, 'buffer');
            assert.equal(wgl.genTexture().kind, 'texture');
            assert.equal(wgl.genVertexArray().kind, 'vertexArray');
            assert.ok(wgl.createBuffer('ARRAY_BUFFER', 'STATIC_DRAW') instanceof Buffer);
        });

        it('sets the clear colour from the background option', () => {
            const { gl } = canvas.create({ background: 'ff8000' });
            const [[r, g, b, a]] = gl.mock.initCalls.filter(c => c.name === 'clearColor').map(c => c.args);
            assert.deepEqual([r, g.toFixed(3), b, a], [1, (128 / 255).toFixed(3), 0, 1]);
        });

        it('uses pixelated rendering when antialias is off', () => {
            assert.equal(canvas.create({ antialias: false }).wgl.element.style.imageRendering, 'pixelated');
            assert.equal(canvas.create({ antialias: true }).wgl.element.style.imageRendering, 'auto');
        });
    });

    describe('drawingBufferWidth / drawingBufferHeight', () => {
        it('reads the current values from the context', () => {
            const { wgl, gl } = canvas.create();
            gl.drawingBufferWidth = 800;
            gl.drawingBufferHeight = 600;
            assert.deepEqual([wgl.drawingBufferWidth, wgl.drawingBufferHeight], [800, 600]);
        });
    });

    describe('dispose', () => {
        it('frees the uniforms and releases the context', () => {
            const { wgl, gl } = canvas.create();
            wgl.dispose();
            assert.equal(wgl.u, null);
            assert.equal(gl.mock.count('loseContext'), 1);
        });

        it('does nothing the second time, and does not unregister another canvas', () => {
            const a = canvas.create();
            const b = canvas.create();
            a.wgl.dispose();
            a.wgl.dispose();
            assert.equal(a.gl.mock.count('loseContext'), 1);

            // b must still follow window resizes.
            setWindow(640, 360);
            globalThis.onresize();
            assert.deepEqual(b.wgl.element.style.width, '640px');
        });
    });

    describe('resize', () => {
        // Defaults: fullscreen, target 960x540, orientation 'automatic', scaleFactorOffs 0.7. Window: 1280x720.

        it('scales the target size to fit the window', () => {
            const { wgl, gl } = canvas.create();
            assert.deepEqual(layout(wgl), {
                logical: [960, 540], physical: [1920, 1080], css: ['1280px', '720px'], scale: 2, flipped: false,
            });
            assert.deepEqual(gl.mock.initCalls.filter(c => c.name === 'viewport').at(-1).args, [0, 0, 1920, 1080]);
        });

        it('automatic: swaps the target size on a portrait window', () => {
            setWindow(720, 1280);
            assert.deepEqual(layout(canvas.create().wgl), {
                logical: [540, 960], physical: [1080, 1920], css: ['720px', '1280px'], scale: 2, flipped: false,
            });
        });

        it('landscape: rotates the canvas on a portrait window', () => {
            setWindow(720, 1280);
            assert.deepEqual(layout(canvas.create({ orientation: 'landscape' }).wgl), {
                logical: [960, 540], physical: [1080, 1920], css: ['720px', '1280px'], scale: 2, flipped: true,
            });
        });

        it('portrait: rotates the canvas on a landscape window', () => {
            assert.equal(canvas.create({ orientation: 'portrait' }).wgl.isFlipped, true);
        });

        for (const orientation of ['default', 'strict']) {
            it(`${orientation}: keeps the target size as given on a portrait window`, () => {
                setWindow(720, 1280);
                assert.deepEqual(layout(canvas.create({ orientation }).wgl), {
                    logical: [960, 540], physical: [960, 540], css: ['720px', '405px'], scale: 1, flipped: false,
                });
            });
        }

        it('never uses a scale factor below 1', () => {
            setWindow(100, 56);
            assert.equal(canvas.create().wgl.globalScale, 1);
        });

        it('includes the device pixel ratio, capped by scaleFactorMax', () => {
            setWindow(1280, 720, 3);
            assert.equal(canvas.create().wgl.globalScale, 4);
            assert.equal(canvas.create({ scaleFactorMax: 2 }).wgl.globalScale, 2);
        });

        it('uses the given size when not fullscreen', () => {
            assert.deepEqual(layout(canvas.create({ fullscreen: false, width: 400, height: 300 }).wgl), {
                logical: [400, 300], physical: [400, 300], css: ['400px', '300px'], scale: 1, flipped: false,
            });
        });

        it('follows window resizes', () => {
            const { wgl } = canvas.create();
            setWindow(1920, 1080);
            globalThis.onresize();
            assert.deepEqual(layout(wgl).css, ['1920px', '1080px']);
        });
    });
});
