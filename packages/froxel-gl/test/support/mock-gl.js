// Minimal stand-in for a WebGL2RenderingContext. It records every call so tests can check what the library asked GL
// to do, and keeps just enough state (buffer sizes, link result, drawing buffer size) for the library to work.

const CONSTANTS = [
    'ARRAY_BUFFER', 'ELEMENT_ARRAY_BUFFER', 'UNIFORM_BUFFER', 'COPY_READ_BUFFER', 'COPY_WRITE_BUFFER',
    'STATIC_DRAW', 'DYNAMIC_DRAW', 'STREAM_DRAW', 'BUFFER_SIZE',
    'VERTEX_SHADER', 'FRAGMENT_SHADER', 'LINK_STATUS', 'UNIFORM_OFFSET',
    'TEXTURE_2D', 'RGBA', 'RGBA8', 'UNSIGNED_BYTE', 'FLOAT',
    'TEXTURE_MIN_FILTER', 'TEXTURE_MAG_FILTER', 'TEXTURE_WRAP_S', 'TEXTURE_WRAP_T',
    'LINEAR', 'NEAREST', 'LINEAR_MIPMAP_LINEAR', 'NEAREST_MIPMAP_LINEAR',
    'CLAMP_TO_EDGE', 'REPEAT', 'MIRRORED_REPEAT',
    'BLEND', 'DEPTH_TEST', 'SCISSOR_TEST', 'LEQUAL', 'FUNC_ADD', 'ONE', 'ONE_MINUS_SRC_ALPHA',
    'UNPACK_PREMULTIPLY_ALPHA_WEBGL', 'VERSION', 'SHADING_LANGUAGE_VERSION',
];

/** First texture unit enum, as in real WebGL (units are consecutive from here). */
const TEXTURE0 = 0x84C0;

export function createMockGL ()
{
    const gl = { };
    const calls = [];
    const bound = { };      // target -> buffer object
    let nextId = 1;

    CONSTANTS.forEach((name, i) => gl[name] = 0x1000 + i);
    gl.TEXTURE0 = TEXTURE0;

    // Live values the library must not cache (see the drawingBuffer getters in WebGLCanvas).
    gl.drawingBufferWidth = 300;
    gl.drawingBufferHeight = 150;

    const fn = (name, impl = () => undefined) => {
        gl[name] = (...args) => {
            calls.push({ name, args });
            return impl(...args);
        };
    };

    // Object creation.
    fn('createBuffer', () => ({ kind: 'buffer', id: nextId++, size: 0 }));
    fn('createTexture', () => ({ kind: 'texture', id: nextId++ }));
    fn('createVertexArray', () => ({ kind: 'vertexArray', id: nextId++ }));
    fn('createShader', (type) => ({ kind: 'shader', type, id: nextId++ }));
    fn('createProgram', () => ({ kind: 'program', id: nextId++ }));

    // Buffers.
    fn('bindBuffer', (target, buffer) => { bound[target] = buffer; });
    fn('bindBufferBase', (target, index, buffer) => { bound[target] = buffer; });
    fn('bufferData', (target, data) => { bound[target].size = typeof data === 'number' ? data : data.byteLength; });
    fn('getBufferParameter', (target) => bound[target].size);

    // Programs and shaders.
    fn('getProgramParameter', () => mock.linkSucceeds);
    fn('getShaderInfoLog', (shader) => mock.linkSucceeds ? '' : (shader.type === gl.VERTEX_SHADER ? 'vertex error' : 'fragment error'));
    fn('getProgramInfoLog', () => mock.linkSucceeds ? '' : 'link error');
    fn('getAttribLocation', (program, name) => name in mock.attribLocations ? mock.attribLocations[name] : -1);
    fn('getUniformLocation', (program, name) => ({ kind: 'uniformLocation', name }));
    fn('getUniformBlockIndex', (program, name) => name.length);
    fn('getUniformIndices', (program, names) => names.map((_, i) => i));
    fn('getActiveUniforms', (program, indices) => indices.map(i => i * 16));

    // Misc.
    fn('getParameter', (param) => 'mock ' + param);
    fn('getExtension', (name) => name === 'WEBGL_lose_context'
        ? { loseContext: () => calls.push({ name: 'loseContext', args: [] }) }
        : null);

    // Everything else the library calls only needs to be recorded.
    for (const name of [
        'shaderSource', 'compileShader', 'attachShader', 'linkProgram', 'bindAttribLocation', 'useProgram',
        'deleteShader', 'deleteProgram', 'uniformBlockBinding',
        'bufferSubData', 'deleteBuffer',
        'bindVertexArray', 'deleteVertexArray', 'vertexAttribPointer', 'enableVertexAttribArray', 'disableVertexAttribArray',
        'bindTexture', 'activeTexture', 'texParameteri', 'texStorage2D', 'texSubImage2D', 'generateMipmap', 'deleteTexture',
        'enable', 'clearColor', 'clearDepth', 'depthFunc', 'colorMask', 'blendEquationSeparate', 'blendFunc', 'pixelStorei',
        'scissor', 'viewport',
    ]) fn(name);

    // Test helpers. Non-enumerable, so WebGLCanvas' copy loop does not pick them up.
    const mock = {
        calls,
        linkSucceeds: true,
        attribLocations: { position: 0, uv: 1 },
        /** Calls made to the GL function `name`, as arrays of arguments. */
        callsTo: (name) => calls.filter(c => c.name === name).map(c => c.args),
        count: (name) => calls.filter(c => c.name === name).length,
        reset: () => { calls.length = 0; },
    };
    Object.defineProperty(gl, 'mock', { value: mock, enumerable: false });

    return gl;
}
