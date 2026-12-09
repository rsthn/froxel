import assert from 'node:assert/strict';
import { useCanvas } from './support/canvas.js';
import { env } from './support/env.js';
import { WebGLCanvas } from '../src/main.js';

describe('Texture', () => {
    const canvas = useCanvas();

    describe('storage allocation', () => {
        it('allocates once when bindTexture() comes first', () => {
            const { wgl, gl } = canvas.create();
            const texture = wgl.createTexture(64, 64);
            texture.bindTexture();
            texture.bindTexture();
            texture.allocate();
            assert.equal(gl.mock.count('texStorage2D'), 1);
            assert.equal(texture.allocated, true);
        });

        it('allocates once when allocate() comes first', () => {
            const { wgl, gl } = canvas.create();
            const texture = wgl.createTexture(64, 64);
            texture.allocate();
            texture.allocate();
            texture.bindTexture();
            assert.equal(gl.mock.count('texStorage2D'), 1);
        });

        it('uses the mipmap level count for the storage', () => {
            const { wgl, gl } = canvas.create();
            wgl.createTexture(64, 64).setMipmapLevels(4).allocate();
            assert.equal(gl.mock.callsTo('texStorage2D')[0][1], 4);
        });

        it('ignores setMipmapLevels once the storage exists', () => {
            const { wgl } = canvas.create();
            const texture = wgl.createTexture(64, 64).allocate();
            texture.setMipmapLevels(4);
            assert.equal(texture.mipmapLevels, 0);
        });
    });

    describe('filter and wrap mode', () => {
        it('only sets GL parameters once the storage exists', () => {
            const { wgl, gl } = canvas.create();
            const texture = wgl.createTexture(64, 64).setFilter('NEAREST').setWrapMode('REPEAT');
            assert.equal(gl.mock.count('texParameteri'), 0);

            texture.allocate();
            const params = new Map(gl.mock.callsTo('texParameteri').map(([, pname, value]) => [pname, value]));
            assert.equal(params.get(gl.TEXTURE_MAG_FILTER), gl.NEAREST);
            assert.equal(params.get(gl.TEXTURE_WRAP_S), gl.REPEAT);
        });

        it('applies MIRRORED_REPEAT', () => {
            const { wgl, gl } = canvas.create();
            wgl.createTexture(64, 64).setWrapMode('MIRRORED_REPEAT').allocate();
            const params = new Map(gl.mock.callsTo('texParameteri').map(([, pname, value]) => [pname, value]));
            assert.equal(params.get(gl.TEXTURE_WRAP_T), gl.MIRRORED_REPEAT);
        });
    });

    describe('upload', () => {
        it('uploads the whole image when it fits', () => {
            const { wgl, gl } = canvas.create();
            wgl.createTexture(64, 64).upload({ width: 32, height: 16 });
            const [[, , x, y, width, height]] = gl.mock.callsTo('texSubImage2D');
            assert.deepEqual([x, y, width, height], [0, 0, 32, 16]);
        });

        it('clips the image to the texture, measured from the offset', () => {
            const { wgl, gl } = canvas.create();
            wgl.createTexture(64, 64).upload({ width: 50, height: 50 }, 40, 20);
            const [[, , x, y, width, height]] = gl.mock.callsTo('texSubImage2D');
            assert.deepEqual([x, y, width, height], [40, 20, 24, 44]);
        });

        it('generates mipmaps after the upload when mipmapping is on', () => {
            const { wgl, gl } = canvas.create();
            wgl.createTexture(64, 64).setMipmapLevels(3).upload({ width: 64, height: 64 });
            assert.equal(gl.mock.count('generateMipmap'), 1);
        });
    });

    describe('activeTexture', () => {
        it('uses the unit as given, including 16 and above', () => {
            const { wgl, gl } = canvas.create();
            const texture = wgl.createTexture(64, 64);
            texture.activeTexture(3);
            texture.activeTexture(20);
            assert.deepEqual(gl.mock.callsTo('activeTexture').map(([unit]) => unit - gl.TEXTURE0), [3, 20]);
        });
    });

    describe('deleteTexture', () => {
        it('deletes the GL texture', () => {
            const { wgl, gl } = canvas.create();
            const texture = wgl.createTexture(64, 64);
            texture.deleteTexture();
            assert.deepEqual(gl.mock.callsTo('deleteTexture'), [[texture.texture]]);
        });
    });

    describe('loading from a URL', () => {
        it('requests images with crossOrigin = anonymous', async () => {
            await WebGLCanvas.loadImage('https://cdn.example.com/a.png');
            assert.equal(env.images.at(-1).crossOriginAtLoad, 'anonymous');
        });

        it('rejects with the URL when the image cannot be loaded', async () => {
            await assert.rejects(WebGLCanvas.loadImage('missing.png'), /missing\.png/);
        });

        it('creates a texture of the image size and uploads the image', async () => {
            const { wgl, gl } = canvas.create();
            const texture = await wgl.loadTextureFromUrl('a.png', 2);
            assert.deepEqual([texture.width, texture.height, texture.mipmapLevels], [64, 32, 2]);
            assert.equal(gl.mock.callsTo('texSubImage2D')[0][8], env.images.at(-1));
        });
    });
});
