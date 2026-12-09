
import WebGLCanvas from './webgl-canvas.js';

/**
 * Represents a WebGL buffer.
 */
export default class Buffer
{
    /**
     * Reference to the WebGLCanvas.
     * @readonly @type {WebGLCanvas}
     */
    gl;

    /**
     * Buffer target.
     * @readonly @type {number}
     */
    target;

    /**
     * Buffer usage mode.
     * @readonly @type {number}
     */
    usage;

    /**
     * Buffer object resource.
     * @readonly @type {WebGLBuffer}
     */
    buffer;

    /**
     * Buffer size in bytes.
     * @readonly @type {number}
     */
    byteLength;

    /**
     * Source buffer, used for automatic upload of data to the GPU memory when `update` is called.
     * @readonly @type {ArrayBufferView}
     */
    source;

    /**
     * Byte view (Uint8Array) over the same memory as `source`, created once in `bufferSource` so that `update` can work in bytes
     * regardless of the source's element type.
     * @private @type {Uint8Array}
     */
    sourceBytes;

    /**
     * Creates a WebGL buffer.
     * @param {WebGLCanvas} gl
     * @param {number} target
     * @param {number} usage
     */
    constructor (gl, target, usage)
    {
        this.gl = gl;
        this.target = target;
        this.usage = usage;

        this.buffer = gl.genBuffer();
        this.byteLength = null;

        this.source = null;
        this.sourceBytes = null;
    }

    /**
     * Binds the buffer to its respective WebGL target.
     * @returns {Buffer}
     */
    bindBuffer()
    {
        if (this.gl.state.buffer[this.target] === this)
            return this;

        this.gl.bindBuffer(this.target, this.buffer);
        this.gl.state.buffer[this.target] = this;
        return this;
    }

    /**
     * Unbinds the buffer from its GPU buffer target.
     * @returns {Buffer}
     */
    unbindBuffer()
    {
        this.gl.bindBuffer(this.target, null);
        this.gl.state.buffer[this.target] = null;
        return this;
    }

    /**
     * Allocates the specified number of bytes for the buffer.
     * @param {number} numBytes
     * @returns {Buffer}
     */
    allocate (numBytes)
    {
        this.bindBuffer();
        this.gl.bufferData(this.target, numBytes, this.usage);
        this.byteLength = numBytes;
        return this;
    }

    /**
     * Initializes and creates the buffer object's data store.
     * @param {ArrayBufferView} srcData
     * @param {number} srcOffset?
     * @returns {Buffer}
     */
    bufferData (srcData, srcOffset=0)
    {
        this.bindBuffer();
        this.gl.bufferData(this.target, srcData, this.usage, srcOffset);
        this.byteLength = this.gl.getBufferParameter(this.target, this.gl.BUFFER_SIZE);
        return this;
    }

    /**
     * Updates a subset of the buffer object's data store. 
     * @param {number} dstByteOffset
     * @param {ArrayBufferView} srcData
     * @param {number} srcOffset? - Offset in elements of `srcData`.
     * @param {number} length? - Number of elements of `srcData` to copy. Defaults to all elements after `srcOffset`.
     * @returns {Buffer}
     */
    bufferSubData (dstByteOffset, srcData, srcOffset=0, length=0)
    {
        this.bindBuffer();
        this.gl.bufferSubData(this.target, dstByteOffset, srcData, srcOffset, length ? length : (srcData.length ?? srcData.byteLength) - srcOffset);
        return this;
    }

    /**
     * Deletes the buffer.
     */
    deleteBuffer()
    {
        this.gl.deleteBuffer(this.buffer);

        // Deleting a bound buffer unbinds it, keep the state cache in sync.
        if (this.gl.state.buffer[this.target] === this)
            this.gl.state.buffer[this.target] = null;
    }

    /**
     * Sets the buffer source. When not `null`, calling `update` will automatically upload the source buffer's data to the GPU.
     * Any typed array (or DataView) is accepted; `update` offsets and lengths are always in bytes.
     * @param {ArrayBufferView|null} buffer
     * @returns {Buffer}
     */
    bufferSource (buffer)
    {
        if (buffer === null) {
            this.source = this.sourceBytes = null;
            return this;
        }

        if (this.byteLength === null)
            this.bufferData(buffer);

        this.source = buffer;
        this.sourceBytes = new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength);
        return this;
    }

    /**
     * Updates the buffer in the GPU with data from the source buffer (only when not `null`). The same byte range is read from the
     * source and written to the GPU buffer.
     * @param {number} byteOffset
     * @param {number} byteLength - Number of bytes to upload. Defaults to everything from `byteOffset` to the end of the source.
     * @returns {Buffer}
     */
    update (byteOffset=0, byteLength=0)
    {
        if (this.sourceBytes === null)
            return this;

        const available = this.sourceBytes.length - byteOffset;
        if (available <= 0)
            return this;

        this.bufferSubData(byteOffset, this.sourceBytes, byteOffset, byteLength ? Math.min(byteLength, available) : available);
        return this;
    }
};
