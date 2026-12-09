import assert from 'node:assert/strict';
import { useCanvas } from './support/canvas.js';

describe('VertexArray', () => {
    const canvas = useCanvas();

    it('skips binding a vertex array that is already bound', () => {
        const { wgl, gl } = canvas.create();
        const vao = wgl.createVertexArray();
        vao.bindVertexArray().bindVertexArray();
        assert.equal(gl.mock.count('bindVertexArray'), 1);
    });

    it('forgets the cached element buffer when a vertex array is bound or unbound', () => {
        const { wgl } = canvas.create();
        const vao = wgl.createVertexArray();
        const ebo = wgl.createElementBuffer('STATIC_DRAW');

        ebo.bindBuffer();
        vao.bindVertexArray();
        assert.equal(wgl.state.buffer[wgl.ELEMENT_ARRAY_BUFFER], null);

        ebo.bindBuffer();
        vao.unbindVertexArray();
        assert.equal(wgl.state.buffer[wgl.ELEMENT_ARRAY_BUFFER], null);
    });

    it('keeps the cached array buffer, which is not part of the vertex array state', () => {
        const { wgl } = canvas.create();
        const vbo = wgl.createVertexBuffer('STATIC_DRAW').bindBuffer();
        wgl.createVertexArray().bindVertexArray();
        assert.equal(wgl.state.buffer[wgl.ARRAY_BUFFER], vbo);
    });

    it('forgets a deleted vertex array that was bound', () => {
        const { wgl, gl } = canvas.create();
        const vao = wgl.createVertexArray().bindVertexArray();
        wgl.createElementBuffer('STATIC_DRAW').bindBuffer();
        vao.deleteVertexArray();
        assert.deepEqual(gl.mock.callsTo('deleteVertexArray'), [[vao.vertexArray]]);
        assert.equal(wgl.state.vertexArray, null);
        assert.equal(wgl.state.buffer[wgl.ELEMENT_ARRAY_BUFFER], null);
    });

    it('keeps the bound vertex array when another one is deleted', () => {
        const { wgl } = canvas.create();
        const other = wgl.createVertexArray();
        const bound = wgl.createVertexArray().bindVertexArray();
        other.deleteVertexArray();
        assert.equal(wgl.state.vertexArray, bound);
    });
});
