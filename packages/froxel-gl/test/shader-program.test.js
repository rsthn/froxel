import assert from 'node:assert/strict';
import { useCanvas } from './support/canvas.js';
import { ShaderProgram, UniformBuffer } from '../src/main.js';

const VS = 'void main() { gl_Position = vec4(0.0); }';
const FS = 'out vec4 color; void main() { color = vec4(1.0); }';

describe('ShaderProgram', () => {
    const canvas = useCanvas();

    afterEach(() => {
        ShaderProgram.attribLocations.clear();
    });

    describe('shader sources', () => {
        it('adds the #version header when it is missing', () => {
            const { wgl, gl } = canvas.create();
            wgl.createShaderProgram(VS, FS);
            for (const [, source] of gl.mock.callsTo('shaderSource'))
                assert.ok(source.startsWith('#version 300 es\nprecision highp float;\n'));
        });

        it('keeps an existing #version header, even after leading whitespace', () => {
            const { wgl, gl } = canvas.create();
            wgl.createShaderProgram('\n   #version 300 es\n' + VS, '  #version 300 es\n' + FS);
            for (const [, source] of gl.mock.callsTo('shaderSource')) {
                assert.ok(source.startsWith('#version 300 es\n'));
                assert.equal(source.indexOf('#version'), source.lastIndexOf('#version'), 'only one #version line');
            }
        });
    });

    describe('linking', () => {
        it('deletes the shaders after a successful link', () => {
            const { wgl, gl } = canvas.create();
            const program = wgl.createShaderProgram(VS, FS);
            assert.deepEqual(gl.mock.callsTo('deleteShader').map(([s]) => s), [program.vertexShader, program.fragmentShader]);
            assert.equal(gl.mock.count('deleteProgram'), 0);
        });

        it('throws with every log and frees the shaders and the program when linking fails', () => {
            const { wgl, gl } = canvas.create();
            gl.mock.linkSucceeds = false;

            assert.throws(() => wgl.createShaderProgram(VS, FS), (error) => {
                assert.match(error.message, /Vertex Shader:\nvertex error/);
                assert.match(error.message, /Fragment Shader:\nfragment error/);
                assert.match(error.message, /Program:\nlink error/);
                return true;
            });

            assert.equal(gl.mock.count('deleteShader'), 2);
            assert.equal(gl.mock.count('deleteProgram'), 1);

            // The logs must be read before the shaders are deleted.
            const names = gl.mock.calls.map(c => c.name);
            assert.ok(names.lastIndexOf('getShaderInfoLog') < names.indexOf('deleteShader'));
        });
    });

    describe('global attribute locations', () => {
        it('applies locations given with bindAttribLocation to new programs', () => {
            const { wgl, gl } = canvas.create();
            ShaderProgram.bindAttribLocation(2, 'normal');
            const program = wgl.createShaderProgram(VS, FS);
            assert.deepEqual(gl.mock.callsTo('bindAttribLocation'), [[program.program, 2, 'normal']]);
        });

        it('accepts a Map in bindAttribLocations', () => {
            const { wgl, gl } = canvas.create();
            ShaderProgram.bindAttribLocations(new Map([['position', 0], ['uv', 1]]));
            wgl.createShaderProgram(VS, FS);
            assert.deepEqual(gl.mock.callsTo('bindAttribLocation').map(([, loc, name]) => [name, loc]), [['position', 0], ['uv', 1]]);
        });

        it('accepts a plain object in bindAttribLocations', () => {
            const { wgl, gl } = canvas.create();
            ShaderProgram.bindAttribLocations({ position: 0, uv: 1 });
            wgl.createShaderProgram(VS, FS);
            assert.deepEqual(gl.mock.callsTo('bindAttribLocation').map(([, loc, name]) => [name, loc]), [['position', 0], ['uv', 1]]);
        });
    });

    describe('lookups', () => {
        it('caches attribute locations, including -1 for a missing attribute', () => {
            const { wgl, gl } = canvas.create();
            const program = wgl.createShaderProgram(VS, FS);
            assert.deepEqual(program.getAttribLocations(['position', 'uv', 'nope']), { position: 0, uv: 1, nope: -1 });
            program.getAttribLocation('position');
            program.getAttribLocation('nope');
            assert.equal(gl.mock.count('getAttribLocation'), 3);
        });

        it('caches uniform locations and uniform block indices', () => {
            const { wgl, gl } = canvas.create();
            const program = wgl.createShaderProgram(VS, FS);
            const loc = program.getUniformLocation('time');
            assert.equal(program.getUniformLocation('time'), loc);
            program.getUniformBlockIndex('Camera');
            program.getUniformBlockIndex('Camera');
            assert.equal(gl.mock.count('getUniformLocation'), 1);
            assert.equal(gl.mock.count('getUniformBlockIndex'), 1);
        });

        it('returns uniform indices and offsets by name', () => {
            const { wgl } = canvas.create();
            const program = wgl.createShaderProgram(VS, FS);
            assert.deepEqual(program.getUniformOffsets(['a', 'b']), { a: { index: 0, offset: 0 }, b: { index: 1, offset: 16 } });
        });
    });

    describe('bindUniformBlock', () => {
        it('resolves a block name and a UniformBuffer, and returns the program', () => {
            const { wgl, gl } = canvas.create();
            const program = wgl.createShaderProgram(VS, FS);
            const ubo = wgl.createUniformBuffer('DYNAMIC_DRAW').bufferIndex(5);
            assert.ok(ubo instanceof UniformBuffer);

            assert.equal(program.bindUniformBlock('Camera', ubo), program);
            assert.deepEqual(gl.mock.callsTo('uniformBlockBinding')[0], [program.program, 'Camera'.length, 5]);
        });
    });

    describe('program state', () => {
        it('skips useProgram when the program is already in use', () => {
            const { wgl, gl } = canvas.create();
            const program = wgl.createShaderProgram(VS, FS);
            program.useProgram().useProgram();
            assert.equal(gl.mock.count('useProgram'), 1);
        });

        it('forgets the current program when it is deleted', () => {
            const { wgl, gl } = canvas.create();
            const program = wgl.createShaderProgram(VS, FS).useProgram();
            program.deleteProgram();
            assert.deepEqual(gl.mock.callsTo('deleteProgram'), [[program.program]]);
            assert.equal(wgl.state.program, null);
        });

        it('keeps the current program when another one is deleted', () => {
            const { wgl } = canvas.create();
            const other = wgl.createShaderProgram(VS, FS);
            const current = wgl.createShaderProgram(VS, FS).useProgram();
            other.deleteProgram();
            assert.equal(wgl.state.program, current);
        });
    });
});
