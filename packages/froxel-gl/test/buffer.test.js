import assert from 'node:assert/strict';
import { useCanvas } from './support/canvas.js';

describe('Buffer', () => {
    const canvas = useCanvas();

    describe('bufferSource / update', () => {
        // 4 floats = 16 bytes.
        const setup = () => {
            const { wgl, gl } = canvas.create();
            const buffer = wgl.createVertexBuffer('STATIC_DRAW');
            buffer.bufferSource(new Float32Array([1, 2, 3, 4]));
            gl.mock.reset();
            return { buffer, gl };
        };

        it('allocates the GPU buffer from the source when it has no size yet', () => {
            const { wgl, gl } = canvas.create();
            const buffer = wgl.createVertexBuffer('STATIC_DRAW');
            buffer.bufferSource(new Float32Array(4));
            assert.equal(gl.mock.count('bufferData'), 1);
            assert.equal(buffer.byteLength, 16);
        });

        it('uploads the same byte range it reads, whatever the source element type', () => {
            const { buffer, gl } = setup();
            buffer.update(4, 8);

            const [[target, dstByteOffset, src, srcOffset, length]] = gl.mock.callsTo('bufferSubData');
            assert.equal(target, gl.ARRAY_BUFFER);
            assert.equal(dstByteOffset, 4);
            assert.ok(src instanceof Uint8Array, 'uploads through a byte view');
            assert.equal(src.buffer, buffer.source.buffer, 'the byte view shares the source memory');
            assert.equal(srcOffset, 4);
            assert.equal(length, 8);
        });

        it('defaults the length to the rest of the source', () => {
            const { buffer, gl } = setup();
            buffer.update(8);
            assert.equal(gl.mock.callsTo('bufferSubData')[0][4], 8);

            gl.mock.reset();
            buffer.update();
            assert.equal(gl.mock.callsTo('bufferSubData')[0][4], 16);
        });

        it('caps the length at the end of the source', () => {
            const { buffer, gl } = setup();
            buffer.update(12, 100);
            assert.equal(gl.mock.callsTo('bufferSubData')[0][4], 4);
        });

        it('does nothing when the offset is at or past the end of the source', () => {
            const { buffer, gl } = setup();
            buffer.update(16);
            buffer.update(20, 4);
            assert.equal(gl.mock.count('bufferSubData'), 0);
        });

        it('does nothing after the source is cleared with null', () => {
            const { buffer, gl } = setup();
            buffer.bufferSource(null);
            buffer.update();
            assert.equal(buffer.source, null);
            assert.equal(gl.mock.count('bufferSubData'), 0);
        });
    });

    describe('bufferSubData', () => {
        it('defaults the length to the elements after srcOffset', () => {
            const { wgl, gl } = canvas.create();
            const buffer = wgl.createVertexBuffer('STATIC_DRAW').allocate(64);
            buffer.bufferSubData(0, new Float32Array(4), 1);
            assert.equal(gl.mock.callsTo('bufferSubData')[0][4], 3);
        });
    });

    describe('binding cache', () => {
        it('skips binding a buffer that is already bound', () => {
            const { wgl, gl } = canvas.create();
            const buffer = wgl.createBuffer('ARRAY_BUFFER', 'STATIC_DRAW');
            buffer.bindBuffer();
            buffer.bindBuffer();
            assert.equal(gl.mock.count('bindBuffer'), 1);
        });

        it('binds again after unbindBuffer', () => {
            const { wgl, gl } = canvas.create();
            const buffer = wgl.createBuffer('ARRAY_BUFFER', 'STATIC_DRAW');
            buffer.bindBuffer().unbindBuffer().bindBuffer();
            assert.deepEqual(gl.mock.callsTo('bindBuffer').map(([, b]) => b), [buffer.buffer, null, buffer.buffer]);
        });

        it('forgets a deleted buffer that was bound', () => {
            const { wgl } = canvas.create();
            const buffer = wgl.createBuffer('ARRAY_BUFFER', 'STATIC_DRAW').bindBuffer();
            buffer.deleteBuffer();
            assert.equal(wgl.state.buffer[wgl.ARRAY_BUFFER], null);
        });

        it('keeps another bound buffer when deleting one that is not bound', () => {
            const { wgl } = canvas.create();
            const a = wgl.createBuffer('ARRAY_BUFFER', 'STATIC_DRAW');
            const b = wgl.createBuffer('ARRAY_BUFFER', 'STATIC_DRAW').bindBuffer();
            a.deleteBuffer();
            assert.equal(wgl.state.buffer[wgl.ARRAY_BUFFER], b);
        });
    });

    describe('UniformBuffer.bufferIndex', () => {
        it('binds to the indexed point and records the buffer as bound to UNIFORM_BUFFER', () => {
            const { wgl, gl } = canvas.create();
            const ubo = wgl.createUniformBuffer('DYNAMIC_DRAW');
            ubo.bufferIndex(3);
            assert.deepEqual(gl.mock.callsTo('bindBufferBase')[0], [gl.UNIFORM_BUFFER, 3, ubo.buffer]);
            assert.equal(ubo.bindingIndex, 3);
            assert.equal(wgl.state.buffer[gl.UNIFORM_BUFFER], ubo);

            ubo.bindBuffer();
            assert.equal(gl.mock.count('bindBuffer'), 0, 'already bound by bindBufferBase');
        });
    });

    describe('VertexBuffer', () => {
        it('passes the stride and the named data type to vertexAttribPointer', () => {
            const { wgl, gl } = canvas.create();
            const vbo = wgl.createVertexBuffer('STATIC_DRAW').bufferStride(20);
            vbo.attribPointer(1, 2, 'FLOAT', 12);
            assert.deepEqual(gl.mock.callsTo('vertexAttribPointer')[0], [1, 2, gl.FLOAT, false, 20, 12]);
        });
    });
});
