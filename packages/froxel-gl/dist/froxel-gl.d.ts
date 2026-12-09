import { Mat4, Vec4 } from 'froxel-math';

/**
 * Represents a WebGL buffer.
 */
export declare class Buffer {
	/**
	 * Creates a WebGL buffer.
	 * @param {WebGLCanvas} gl
	 * @param {number} target
	 * @param {number} usage
	 */
	constructor(gl: WebGLCanvas, target: number, usage: number);
	/**
	 * Reference to the WebGLCanvas.
	 * @readonly @type {WebGLCanvas}
	 */
	readonly gl: WebGLCanvas;
	/**
	 * Buffer target.
	 * @readonly @type {number}
	 */
	readonly target: number;
	/**
	 * Buffer usage mode.
	 * @readonly @type {number}
	 */
	readonly usage: number;
	/**
	 * Buffer object resource.
	 * @readonly @type {WebGLBuffer}
	 */
	readonly buffer: WebGLBuffer;
	/**
	 * Buffer size in bytes.
	 * @readonly @type {number}
	 */
	readonly byteLength: number;
	/**
	 * Source buffer, used for automatic upload of data to the GPU memory when `update` is called.
	 * @readonly @type {ArrayBufferView}
	 */
	readonly source: ArrayBufferView;
	/**
	 * Byte view (Uint8Array) over the same memory as `source`, created once in `bufferSource` so that `update` can work in bytes
	 * regardless of the source's element type.
	 * @private @type {Uint8Array}
	 */
	private sourceBytes;
	/**
	 * Binds the buffer to its respective WebGL target.
	 * @returns {Buffer}
	 */
	bindBuffer(): Buffer;
	/**
	 * Unbinds the buffer from its GPU buffer target.
	 * @returns {Buffer}
	 */
	unbindBuffer(): Buffer;
	/**
	 * Allocates the specified number of bytes for the buffer.
	 * @param {number} numBytes
	 * @returns {Buffer}
	 */
	allocate(numBytes: number): Buffer;
	/**
	 * Initializes and creates the buffer object's data store.
	 * @param {ArrayBufferView} srcData
	 * @param {number} srcOffset?
	 * @returns {Buffer}
	 */
	bufferData(srcData: ArrayBufferView, srcOffset?: number): Buffer;
	/**
	 * Updates a subset of the buffer object's data store.
	 * @param {number} dstByteOffset
	 * @param {ArrayBufferView} srcData
	 * @param {number} srcOffset? - Offset in elements of `srcData`.
	 * @param {number} length? - Number of elements of `srcData` to copy. Defaults to all elements after `srcOffset`.
	 * @returns {Buffer}
	 */
	bufferSubData(dstByteOffset: number, srcData: ArrayBufferView, srcOffset?: number, length?: number): Buffer;
	/**
	 * Deletes the buffer.
	 */
	deleteBuffer(): void;
	/**
	 * Sets the buffer source. When not `null`, calling `update` will automatically upload the source buffer's data to the GPU.
	 * Any typed array (or DataView) is accepted; `update` offsets and lengths are always in bytes.
	 * @param {ArrayBufferView|null} buffer
	 * @returns {Buffer}
	 */
	bufferSource(buffer: ArrayBufferView | null): Buffer;
	/**
	 * Updates the buffer in the GPU with data from the source buffer (only when not `null`). The same byte range is read from the
	 * source and written to the GPU buffer.
	 * @param {number} byteOffset
	 * @param {number} byteLength - Number of bytes to upload. Defaults to everything from `byteOffset` to the end of the source.
	 * @returns {Buffer}
	 */
	update(byteOffset?: number, byteLength?: number): Buffer;
}
export declare class UniformBuffer extends Buffer {
	/**
	 * Creates a buffer for the UNIFORM_BUFFER target.
	 * @param {WebGLCanvas} gl
	 * @param {number} usage
	 */
	constructor(gl: WebGLCanvas, usage: number);
	/**
	 * Uniform block binding index. Set using `bindBufferBase`.
	 * @readonly @type {number}
	 */
	readonly bindingIndex: number;
	/**
	 * Binds the buffer to given index of the UNIFORM_BUFFER binding point.
	 * @param {number} index
	 * @returns {UniformBuffer}
	 */
	bufferIndex(index: number): UniformBuffer;
}
/**
 * Describes a WebGL shader program.
 */
export declare class ShaderProgram {
	/**
	 * Map of global attribute locations.
	 * @readonly @private
	 * @type {Map<string, number>}
	 */
	private static readonly attribLocations;
	/**
	 * Binds a global attribute location to be applied to any newly created shader program.
	 * @param {number} attribLocation
	 * @param {string} attribName
	 */
	static bindAttribLocation(attribLocation: number, attribName: string): void;
	/**
	 * Binds several global attribute locations to be applied to any newly created shader program.
	 * @param {Map<string, number>|{ [key: string]: number }} attribs
	 */
	static bindAttribLocations(attribs: Map<string, number> | {
		[key: string]: number;
	}): void;
	/**
	 * Creates a WebGL GLSL Shader Program.
	 * @param {WebGLCanvas} gl
	 * @param {string} vertexShaderSource
	 * @param {string} fragmentShaderSource
	 */
	constructor(gl: WebGLCanvas, vertexShaderSource: string, fragmentShaderSource: string);
	/**
	 * Reference to the WebGLCanvas.
	 * @readonly @type {WebGLCanvas}
	 */
	readonly gl: WebGLCanvas;
	/**
	 * Vertex shader resource object.
	 * @private @type {WebGLShader}
	 */
	private vertexShader;
	/**
	 * Fragment shader resource object.
	 * @private @type {WebGLShader}
	 */
	private fragmentShader;
	/**
	 * Shader program resource object.
	 * @readonly @type {WebGLProgram}
	 */
	readonly program: WebGLProgram;
	/**
	 * Uniform and uniform block cache.
	 * @private @type {object}
	 */
	private cache;
	/**
	 * Links the program and throws an error if there was any problem.
	 * @private
	 * @throws {Error}
	 * @returns {ShaderProgram}
	 */
	private linkProgram;
	/**
	 * Binds an attribute location to the shader program.
	 * @param {number} attribLocation
	 * @param {string} attribName
	 * @returns {ShaderProgram}
	 */
	bindAttribLocation(attribLocation: number, attribName: string): ShaderProgram;
	/**
	 * Returns the location of an attribute.
	 * @param {string} attribName
	 * @returns {number} The attribute location, or -1 if the program has no such attribute.
	 */
	getAttribLocation(attribName: string): number;
	/**
	 * Returns the location of one or more attributes.
	 * @param {Array<string>} attribNames
	 * @returns {{ [key: string]: number }}
	 */
	getAttribLocations(attribNames: Array<string>): {
		[key: string]: number;
	};
	/**
	 * Activates the shader program for subsequent drawing operations.
	 * @returns {ShaderProgram}
	 */
	useProgram(): ShaderProgram;
	/**
	 * Returns the location of a uniform variable.
	 * @param {string} uniformName
	 * @returns {WebGLUniformLocation}
	 */
	getUniformLocation(uniformName: string): WebGLUniformLocation;
	/**
	 * Returns the location of one or more uniform variables.
	 * @param {Array<string>} uniformNames
	 * @returns {{ [key: string]: WebGLUniformLocation }}
	 */
	getUniformLocations(uniformNames: Array<string>): {
		[key: string]: WebGLUniformLocation;
	};
	/**
	 * Returns the index and offset of one or more uniform variables. Highly useful to build an appropriate uniform buffer object (UBO) when
	 * the exact layout of the data is not known beforehand (but the uniform names are).
	 * @param {Array<string>} uniformNames
	 * @returns {{ [key: string]: { index: number, offset: number } }}
	 */
	getUniformOffsets(uniformNames: Array<string>): {
		[key: string]: {
			index: number;
			offset: number;
		};
	};
	/**
	 * Returns the index of a uniform block.
	 * @param {string} blockName
	 * @returns {number}
	 */
	getUniformBlockIndex(blockName: string): number;
	/**
	 * Returns the indices of one or more uniform blocks.
	 * @param {Array<string>} blockNames
	 * @returns {{ [key: string]: number }}
	 */
	getUniformBlockIndices(blockNames: Array<string>): {
		[key: string]: number;
	};
	/**
	 * Binds a uniform buffer to a uniform block in the program.
	 * @param {number|string} blockIdentifier
	 * @param {number|UniformBuffer} bindingIndex
	 * @returns {ShaderProgram}
	 */
	bindUniformBlock(blockIdentifier: number | string, bindingIndex: number | UniformBuffer): ShaderProgram;
	/**
	 * Deletes the shader program.
	 */
	deleteProgram(): void;
}
/**
 * Vertex Array Object (VAO) is a data structure that stores information about an associated element buffer, one or more vertex attribute
 * pointers, and also one or more vertex buffers.
 * @param {WebGLCanvas} gl
 */
export declare function VertexArray(gl: WebGLCanvas): void;
export declare class VertexArray {
	/**
	 * Vertex Array Object (VAO) is a data structure that stores information about an associated element buffer, one or more vertex attribute
	 * pointers, and also one or more vertex buffers.
	 * @param {WebGLCanvas} gl
	 */
	constructor(gl: WebGLCanvas);
	/**
	 * Reference to the WebGLCanvas.
	 * @readonly @type {WebGLCanvas}
	 */
	readonly gl: WebGLCanvas;
	/**
	 * Vertex array object resource.
	 * @type {WebGLVertexArrayObject}
	 */
	vertexArray: WebGLVertexArrayObject;
	/**
	 * Binds the vertex array object to the GPU.
	 * @returns {VertexArray}
	 */
	bindVertexArray(): VertexArray;
	/**
	 * Unbinds the vertex array object from the GPU.
	 * @returns {VertexArray}
	 */
	unbindVertexArray(): VertexArray;
	/**
	 * Deletes the vertex array object.
	 */
	deleteVertexArray(): void;
}
/**
 * @typedef {'BYTE'|'UNSIGNED_BYTE'|'SHORT'|'UNSIGNED_SHORT'|'FLOAT'} WebGLAttribType
 */
export declare class VertexBuffer extends Buffer {
	/**
	 * Creates a buffer for the ARRAY_BUFFER target.
	 * @param {WebGLCanvas} gl
	 * @param {number} usage
	 */
	constructor(gl: WebGLCanvas, usage: number);
	/**
	 * Stride of the buffer.
	 * @readonly @type {number}
	 */
	readonly stride: number;
	/**
	 * Sets the stride of the vertex buffer.
	 * @param {number} stride
	 * @returns {VertexBuffer}
	 */
	bufferStride(stride: number): VertexBuffer;
	/**
	 * Configures a vertex attribute pointer.
	 * @param {number} attribLocation - Location of the attribute within the shader program.
	 * @param {number} numElems - Number of elements (of `dataType`) for this attribute.
	 * @param {WebGLAttribType} dataType - Type of the attribute.
	 * @param {number} byteOffset - Offset within the buffer to the first value.
	 * @returns {VertexBuffer}
	 */
	attribPointer(attribLocation: number, numElems: number, dataType: WebGLAttribType, byteOffset?: number): VertexBuffer;
	/**
	 * Enables the attribute vertex array at the specified location.
	 * @param {number} attribLocation
	 * @returns {VertexBuffer}
	 */
	enableAttrib(attribLocation: number): VertexBuffer;
	/**
	 * Disables the attribute vertex array at the specified location.
	 * @param {number} attribLocation
	 * @returns {VertexBuffer}
	 */
	disableAttrib(attribLocation: number): VertexBuffer;
}
export type WebGLAttribType = "BYTE" | "UNSIGNED_BYTE" | "SHORT" | "UNSIGNED_SHORT" | "FLOAT";
export declare class ElementBuffer extends Buffer {
	/**
	 * Creates a buffer for the ELEMENT_ARRAY_BUFFER target.
	 * @param {WebGLCanvas} gl
	 * @param {number} usage
	 */
	constructor(gl: WebGLCanvas, usage: number);
}
/**
 * @typedef {'NEAREST'|'LINEAR'} TextureFilterType
 */
/**
 * @typedef {'REPEAT'|'CLAMP_TO_EDGE'|'MIRRORED_REPEAT'} TextureWrapMode
 */
/**
 * WebGLCanvas Texture Object.
 */
export declare class Texture {
	/**
	 * Creates an empty texture object of the specified size.
	 * @param {WebGLCanvas} gl
	 * @param {number} width - Physical texture width.
	 * @param {number} height - Physical texture height.
	 * @param {number} [targetWidth] - Logical texture width.
	 * @param {number} [targetHeight] - Logical texture height.
	 */
	constructor(gl: WebGLCanvas, width: number, height: number, targetWidth?: number, targetHeight?: number);
	/**
	 * Reference to the WebGLCanvas.
	 * @readonly @type {WebGLCanvas}
	 */
	readonly gl: WebGLCanvas;
	/**
	 * Texture object resource.
	 * @readonly @type {WebGLTexture}
	 */
	readonly texture: WebGLTexture;
	/**
	 * Texture width (physical width).
	 * @readonly @type {number}
	 */
	readonly width: number;
	/**
	 * Texture height (physical height).
	 * @readonly @type {number}
	 */
	readonly height: number;
	/**
	 * Target width originally requested (logical width).
	 * @readonly @type {number}
	 */
	readonly targetWidth: number;
	/**
	 * Target height originally requested (logical height).
	 * @readonly @type {number}
	 */
	readonly targetHeight: number;
	/**
	 * Scale of the texture (physical width / logical width).
	 * @readonly @type {number}
	 */
	readonly scale: number;
	/**
	 * Texture filter type. Defaults to `LINEAR`.
	 * @readonly @type {TextureFilterType}
	 */
	readonly filterType: TextureFilterType;
	/**
	 * Texture wrap mode. Defaults to `CLAMP_TO_EDGE`.
	 * @readonly @type {TextureWrapMode}
	 */
	readonly wrapMode: TextureWrapMode;
	/**
	 * Number of mipmap levels (use 0 to disable). Default is `0`.
	 * @readonly @type {number}
	 */
	readonly mipmapLevels: number;
	/**
	 * Storage allocation state: `false` = not allocated, `null` = allocation in progress
	 * (stops bindTexture() and allocate() from recursing into each other), `true` = allocated.
	 * @readonly @private @type {boolean|null}
	 */
	private readonly allocated;
	/**
	 * Binds the texture to the `TEXTURE_2D` target and allocates the texture storage if not allocated yet.
	 * @returns {Texture}
	 */
	bindTexture(): Texture;
	/**
	 * Allocates the texture storage.
	 * @returns {Texture}
	 */
	allocate(): Texture;
	/**
	 * Applies the texture filter.
	 * @private
	 * @param {boolean} [bindTexture]
	 * @returns {Texture}
	 */
	private applyFilter;
	/**
	 * Applies the texture wrap mode.
	 * @private
	 * @param {boolean} [bindTexture]
	 * @returns {Texture}
	 */
	private applyWrap;
	/**
	 * Sets the texture filter type.
	 * @param {TextureFilterType} filterType
	 * @returns {Texture}
	 */
	setFilter(filterType: TextureFilterType): Texture;
	/**
	 * Sets the texture wrap mode.
	 * @param {TextureWrapMode} wrapMode
	 * @returns {Texture}
	 */
	setWrapMode(wrapMode: TextureWrapMode): Texture;
	/**
	 * Sets the number of mipmap levels. Valid only if texture data has not been allocated yet.
	 * @param {number} numLevels
	 * @returns {Texture}
	 */
	setMipmapLevels(numLevels: number): Texture;
	/**
	 * Uploads data to the GPU from the specified image.
	 * @param {HTMLImageElement} image
	 * @param {number} [offsX] - Target X offset.
	 * @param {number} [offsY] - Target Y offset;
	 * @returns {Texture}
	 */
	upload(image: HTMLImageElement, offsX?: number, offsY?: number): Texture;
	/**
	 * Makes the texture active on the specified texture unit.
	 * @param {number} unit - Texture unit index, from 0 to `MAX_COMBINED_TEXTURE_IMAGE_UNITS - 1` (at least 31 in WebGL2).
	 * Any of these units can be read from a fragment shader; what is limited (`MAX_TEXTURE_IMAGE_UNITS`, at least 16) is how
	 * many different textures one shader reads.
	 * @returns {Texture}
	 */
	activeTexture(unit: number): Texture;
	/**
	 * Deletes the texture.
	 */
	deleteTexture(): void;
}
export type TextureFilterType = "NEAREST" | "LINEAR";
export type TextureWrapMode = "REPEAT" | "CLAMP_TO_EDGE" | "MIRRORED_REPEAT";
/**
 * Canvas orientation:
 * - `automatic`: the target width and height are swapped to match the shape of the window (landscape or portrait).
 * - `landscape` / `portrait`: the canvas is rotated 90° when the window has the other shape.
 * - `default` / `strict`: fixed orientation, the target width and height are used as given, with no rotation or swap.
 */
export type WebGLCanvasOrientation = "default" | "landscape" | "portrait" | "automatic" | "strict";
export type WebGLBufferTarget = "ARRAY_BUFFER" | "ELEMENT_ARRAY_BUFFER" | "COPY_READ_BUFFER" | "COPY_WRITE_BUFFER" | "TRANSFORM_FEEDBACK_BUFFER" | "UNIFORM_BUFFER" | "PIXEL_PACK_BUFFER" | "PIXEL_UNPACK_BUFFER";
export type WebGLBufferUsage = "STATIC_DRAW" | "DYNAMIC_DRAW" | "STREAM_DRAW" | "STATIC_READ" | "DYNAMIC_READ" | "STREAM_READ" | "STATIC_COPY" | "DYNAMIC_COPY" | "STREAM_COPY";
export type WebGLCanvasOptions = {
	/**
	 * Positions the canvas to cover the entire screen. default `true`
	 */
	fullscreen?: boolean;
	/**
	 * Indicates if the stencil buffer should be enabled. default `false`
	 */
	stencil?: boolean;
	/**
	 * Background color, must be a 6-digit hex RGB value. default `000000`
	 */
	background?: string;
	/**
	 * Width of the canvas, used only when `fullscreen` is `false`. default `960`
	 */
	width?: number;
	/**
	 * Height of the canvas, used only when `fullscreen` is `false`. default `540`
	 */
	height?: number;
	/**
	 * Orientation of the canvas. Defaults to `'automatic'`.
	 */
	orientation?: WebGLCanvasOrientation;
	/**
	 * Controls the antialias option, set to `false` for pixel-perfect output. Default is `true`.
	 */
	antialias?: boolean;
	/**
	 * Limit of the scale factor, used only when set to greater than zero.
	 */
	scaleFactorMax?: number;
	/**
	 * Offset used to increase the scale factor before the Math.floor operation. Default is `0.7`.
	 */
	scaleFactorOffs?: number;
};
export type WebGLCanvasUniforms = {
	/**
	 * Indicates if the uniforms have changed and should be reloaded in the WebGL program.
	 */
	changed: boolean;
	/**
	 * Transformation to achieve correct target resolution and orientation (automatically set by WebGLCanvas).
	 */
	initial: Mat4;
	/**
	 * Transforms coordinates to view space.
	 */
	view: Mat4;
	/**
	 * Transforms coordinates to NDC space. Use `Utils.setOrtho3D` or `Utils.setPerspective` to configure its value.
	 */
	projection: Mat4;
	/**
	 * Canvas resolution (automatically set by WebGLCanvas).
	 */
	resolution: Vec4;
};
/**
 * WebGL2 Canvas.
 *
 * Default WebGL configuration is set as follows:
 *
 * - `DEPTH_TEST`: enabled, `clearDepth`: 1.0, `depthFunc`: LEQUAL
 * - `BLEND`: enabled, `blendEquationSeparate`: FUNC_ADD, FUNC_ADD, `blendFunc`: ONE, ONE_MINUS_SRC_ALPHA
 * - `UNPACK_PREMULTIPLY_ALPHA_WEBGL`: enabled
 * - `SCISSOR_TEST`: enabled
 *
 * @extends {WebGL2RenderingContext}
 * @param {WebGLCanvasOptions} [options]
 */
export declare function WebGLCanvas(options?: WebGLCanvasOptions): void;
export declare class WebGLCanvas {
	/**
	 * WebGL2 Canvas.
	 *
	 * Default WebGL configuration is set as follows:
	 *
	 * - `DEPTH_TEST`: enabled, `clearDepth`: 1.0, `depthFunc`: LEQUAL
	 * - `BLEND`: enabled, `blendEquationSeparate`: FUNC_ADD, FUNC_ADD, `blendFunc`: ONE, ONE_MINUS_SRC_ALPHA
	 * - `UNPACK_PREMULTIPLY_ALPHA_WEBGL`: enabled
	 * - `SCISSOR_TEST`: enabled
	 *
	 * @extends {WebGL2RenderingContext}
	 * @param {WebGLCanvasOptions} [options]
	 */
	constructor(options?: WebGLCanvasOptions);
	/**
	 * Disposes the canvas and all related resources.
	 */
	dispose(): void;
	u: WebGLCanvasUniforms;
	/**
	 * WebGL2 rendering context.
	 * @private @readonly @type {WebGL2RenderingContext}
	 */
	private readonly gl;
	/**
	 * Contains the state of several WebGL elements (shader program, bound buffer, texture, etc). This is a general object, and each class or interested party
	 * is responsible for accesing and maintaining values in this object.
	 * @private @type {object}
	 */
	private state;
	/**
	 * Underlying HTML5 canvas element.
	 * @readonly @type {HTMLCanvasElement}
	 */
	readonly element: HTMLCanvasElement;
	/**
	 * Logical width of the canvas.
	 * @readonly @type {number}
	 */
	readonly width: number;
	/**
	 * Logical height of the canvas.
	 * @readonly @type {number}
	 */
	readonly height: number;
	/**
	 * Physical canvas width.
	 * @readonly @type {number}
	 */
	readonly physWidth: number;
	/**
	 * Physical canvas height.
	 * @readonly @type {number}
	 */
	readonly physHeight: number;
	/**
	 * Indicates if the canvas is flipped.
	 * @readonly @type {boolean}
	 */
	readonly isFlipped: boolean;
	/**
	 * Canvas global scale.
	 * @readonly @type {number}
	 */
	readonly globalScale: number;
	private init;
	options: any;
	/**
	 * Resizes the canvas to the specified logical size.
	 * @param {number} width
	 * @param {number} height
	 */
	resize(width: number, height: number, updateViewport?: boolean): void;
	updateViewport(): void;
	/**
	 * Creates a shader program with the specified vertex and fragment shader source codes.
	 * @param {string} vertexShaderSource
	 * @param {string} fragmentShaderSource
	 * @returns {ShaderProgram}
	 */
	createShaderProgram(vertexShaderSource: string, fragmentShaderSource: string): ShaderProgram;
	/**
	 * Creates a new vertex array object.
	 * @returns {VertexArray}
	 */
	createVertexArray(): VertexArray;
	/**
	 * Creates a new buffer.
	 * @param {WebGLBufferTarget} target
	 * @param {WebGLBufferUsage} usage
	 * @returns {Buffer}
	 */
	createBuffer(target: WebGLBufferTarget, usage: WebGLBufferUsage): Buffer;
	/**
	 * Creates a new vertex buffer.
	 * @param {WebGLBufferUsage} usage
	 * @returns {VertexBuffer}
	 */
	createVertexBuffer(usage: WebGLBufferUsage): VertexBuffer;
	/**
	 * Creates a new element buffer.
	 * @param {WebGLBufferUsage} usage
	 * @returns {ElementBuffer}
	 */
	createElementBuffer(usage: WebGLBufferUsage): ElementBuffer;
	/**
	 * Creates a new uniform buffer object.
	 * @param {WebGLBufferUsage} usage
	 * @returns {UniformBuffer}
	 */
	createUniformBuffer(usage: WebGLBufferUsage): UniformBuffer;
	/**
	 * Creates a new texture object of the specified size.
	 * @param {number} width - Physical texture width.
	 * @param {number} height - Physical texture height.
	 * @param {number} [targetWidth] - Logical texture width.
	 * @param {number} [targetHeight] - Logical texture height.
	 * @returns {Texture}
	 */
	createTexture(width: number, height: number, targetWidth?: number, targetHeight?: number): Texture;
	/**
	 * Loads an image from the specified URL and creates a texture.
	 * @param {string} url
	 * @param {number} [mipmapLevels] - Number of levels for mipmapping. Defaults to `0`.
	 * @returns {Promise<Texture>}
	 */
	loadTextureFromUrl(url: string, mipmapLevels?: number): Promise<Texture>;
}
export declare namespace WebGLCanvas {
	/**
	 * Loads an image from the specified URL.
	 * @param {string} url
	 * @returns {Promise<HTMLImageElement>}
	 */
	function loadImage(url: string): Promise<HTMLImageElement>;
}
declare function setOrtho3D(outputMatrix: Mat4, left: number, right: number, top: number, bottom: number, near: number, far: number): void;
declare function setPerspective(outputMatrix: Mat4, fieldOfView: any, aspectRatio: any, zNear: any, zFar: any): void;
declare namespace _default {
	export { setOrtho3D };
	export { setPerspective };
}

export {
	_default as Utils,
};

export {};
