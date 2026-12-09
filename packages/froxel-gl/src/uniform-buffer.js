
import WebGLCanvas from './webgl-canvas.js';
import Buffer from './buffer.js';

export default class UniformBuffer extends Buffer
{
    /**
     * Uniform block binding index. Set using `bindBufferBase`.
     * @readonly @type {number}
     */
    bindingIndex;

    /**
     * Creates a buffer for the UNIFORM_BUFFER target.
     * @param {WebGLCanvas} gl
     * @param {number} usage
     */
    constructor (gl, usage)
    {
        super (gl, gl.UNIFORM_BUFFER, usage);
    }

    /**
     * Binds the buffer to given index of the UNIFORM_BUFFER binding point.
     * @param {number} index
     * @returns {UniformBuffer}
     */
    bufferIndex (index)
    {
        // bindBufferBase also binds the buffer to the generic UNIFORM_BUFFER target, keep the state cache in sync.
        this.gl.bindBufferBase(this.target, this.bindingIndex=index, this.buffer);
        this.gl.state.buffer[this.target] = this;
        return this;
    }
};
