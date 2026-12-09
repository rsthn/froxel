# Unreleased

#### WebGLCanvas
- Throws a clear error when froxel-math's `init()` has not run yet, or when WebGL2 is not available.
- `drawingBufferWidth` / `drawingBufferHeight` are now read live from the context instead of being copied once at init.
- `dispose()` can be called more than once safely, frees the uniform matrices/vectors, and releases the WebGL context (`WEBGL_lose_context`).
- Documented the `default` / `strict` orientations (fixed orientation, no rotation or swap).
- The scale factor is never below 1.
- With `antialias: false` the canvas uses `image-rendering: pixelated` (was `crisp-edges`, which Chrome ignores for canvases).

#### Buffer
- `bufferSource` accepts any typed array (or `null` to clear it); `update` offsets and lengths are in bytes and capped to the source size.
- `bufferSubData` now defaults its length to the elements after `srcOffset`.
- The buffer state cache stays in sync on `deleteBuffer`, `UniformBuffer.bufferIndex` and vertex array (un)binding.

#### ShaderProgram
- Shader sources are trimmed before checking for `#version`.
- Added `deleteProgram`. A failed link now frees the shaders and program before throwing.
- `bindAttribLocations` accepts a `Map` as documented (a plain object still works).
- `bindUniformBlock` returns the `ShaderProgram`, as documented.

#### Texture
- `upload` clips to the texture size from the given offset, instead of from (0, 0).
- `activeTexture` no longer wraps unit 16 and above back to 0.
- Added `deleteTexture`.
- `WebGLCanvas.loadImage` sets `crossOrigin = 'anonymous'`, so CORS-enabled images can be used as textures.

#### VertexArray
- Added `deleteVertexArray`.

#### Utils
- `Utils` (`setOrtho3D`, `setPerspective`) is now exported from the package.

<br/>

# v0.0.5 - Jul 15 2026

#### WebGLCanvas
- Added a `state` cache (current program, buffers and vertex array) to skip redundant binds.
- `createBuffer`, `createVertexBuffer`, `createElementBuffer` and `createUniformBuffer` now take target/usage names (i.e. `'STATIC_DRAW'`) instead of GL constants.
- Renamed `createUniformBlockBuffer` to `createUniformBuffer`.
- Removed the `mvp` uniform.
- Depth now clears to `1.0` and uses `LEQUAL`.

#### Buffer
- Added `byteLength`, `bufferSource` and `update` to keep a CPU-side source and re-upload it.
- `bindBuffer` / `unbindBuffer` go through the state cache.

#### VertexBuffer
- Added `bufferStride`, `attribPointer`, `enableAttrib` and `disableAttrib`.

#### UniformBuffer
- Renamed class `UniformBlockBuffer` to `UniformBuffer`, and `bindBufferBase` to `bufferIndex`.

#### ShaderProgram
- Converted to a class.
- Shader sources without a `#version` line get `#version 300 es` and `precision highp float` prepended.
- Uniform locations, uniform block indices and attribute locations are cached.
- Added `getAttribLocation` and `getAttribLocations`; `bindAttribLocation` / `bindAttribLocations` are now static.
- Renamed `uniformBlockBinding` to `bindUniformBlock`.
- `useProgram` goes through the state cache.
- Link errors now include the program info log.

#### VertexArray
- `bindVertexArray` / `unbindVertexArray` go through the state cache.

#### Texture
- Fixed `MIRRORED_REPEAT` wrap mode never being applied.

#### Utils
- Removed `setOrtho2D`.
- `setOrtho3D` now maps depth to [0, 1].
- `setPerspective` now takes `(fieldOfView, aspectRatio, zNear, zFar)`, with the field of view in degrees.

#### Package
- License changed to Apache-2.0.
- `froxel-math` is now a regular dependency (`^0.0.6`), and `asyl` a peer dependency.

<br/>

# v0.0.4 - Jun 25 2023

#### WebGLCanvas
- Added `view`, `projection`, and `mvp` to WebGL uniforms.
- All transformation matrices are now of type Mat4.
- Renamed property 'canvas' to 'element' to be more accurate.
- Added method `createUniformBlockBuffer`.
- Added support to rename functions from original WebGL2RenderingContext.
- Added method `createBuffer`.

#### Utils
- Added utils file with methods `setOrtho2D`, `setOrtho3D` and `setPerspective`.

#### Texture
- Renamed class `TextureObject` to just `Texture`.
- Added method `activeTexture` to activate the texture on a texture unit of the current shader program.
- Using now renamed method `genTexture` to create the texture identifier.

#### Buffer
- Using now renamed method `genBuffer` to create the buffer identifier.

#### VertexArray
- Renamed VertexArrayObject to just VertexArray.
- Using now renamed method `genVertexArray` to create the identifier.

<br/>

# v0.0.3 - Jun 6 2023

#### WebGLCanvas
- Added methods `createTextureObject`, `loadImage` and `loadTextureFromUrl`.

#### TextureObject
- Added class `TextureObject` to easily interact with WebGL textures.

#### Buffer
- Added method `unbindBuffer`, which sets the buffer target in WebGL to `null`.
- Added method `allocate` to allocate a buffer space without data.

#### ShaderProgram
- Added method `getUniformOffsets` to get the index and offset of uniforms in a uniform block.
- Added method `getUniformBlockIndex`, returns the index of a uniform in a uniform block.
- Added methods `getUniformBlockIndices` and `uniformBlockBinding`.

<br/>

# v0.0.2 - Sep 28 2022

#### ShaderProgram
- Methods `linkProgram`, `bindAttribLocation`, and `bindAttribLocations` now return the self ShaderProgram.

#### WebGLCanvas
- Added auto-resizing features and related options.
- Added options `scaleFactorOffs` and `scaleFactorMax`.
