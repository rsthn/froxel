# froxel-gl Audit — Open Issues

Audit date: 2026-07-16. Already fixed in `src/` (not yet rebuilt into `dist/`):
wrap-mode typo, attrib-cache typo, shader error-message precedence (+ missing
program info log), and removal of the unsupported geometry-shader API.

## Bugs

1. **`utils.js` is not exported from `main.js`** — `setOrtho3D` and
   `setPerspective` are unreachable from the published package. The JSDoc on
   `webgl-canvas.js` (projection uniform) also references `setOrtho2D` and
   `setFrustrum`, which don't exist.

2. **`Buffer.update()` misuses source offset** (`buffer.js:158`) — it passes
   `byteOffset` as both the GPU destination offset *and* the source read
   offset, and when `byteLength` is 0 the length defaults to the entire
   source. `update(64)` reads `source[64 .. 64+source.length]`, past the end
   of the source buffer, producing a GL error. Length must be clamped to
   `srcData.length - srcOffset`.

3. **Resize handler clobbers the host app's** (`webgl-canvas.js:213`) —
   `global.onresize = ...` overwrites any handler the app installed. Use
   `addEventListener('resize', ...)` on `globalThis`/`window` (note: `global`
   only exists via the Parcel shim). `dispose()` also never detaches it.

## Design / robustness

4. **State cache blind spots** — `Buffer.bindBuffer()` skips the real bind
   when `state.buffer[target]` matches, but:
   - `UniformBuffer.bufferIndex()` calls `bindBufferBase`, which changes the
     generic `UNIFORM_BUFFER` binding without updating the cache.
   - `bindVertexArray` implicitly swaps the `ELEMENT_ARRAY_BUFFER` binding,
     which the cache doesn't track.
   A later `bindBuffer()` can be skipped when the buffer is not actually
   bound. Invalidate the cache at those points or stop caching those targets.

5. **`dispose()` is incomplete** (`webgl-canvas.js`) — it only deregisters
   from `activeCanvases`. It doesn't release the GL context
   (`WEBGL_lose_context`), free the `Mat4.alloc()`/`Vec4.alloc()` uniforms
   (leaks if froxel-math pools them), or detach the resize handler.
   `linkProgram` also leaks the shader objects on its failure path, and
   `ShaderProgram`/`Texture`/`VertexArray` have no delete/dispose methods.

6. **No null check on `getContext('webgl2')`** (`webgl-canvas.js:339`) — on a
   machine without WebGL2 the property-rebinding loop throws an opaque
   `TypeError` instead of a clear "WebGL2 not supported" error.

7. **`loadImage` doesn't set `crossOrigin = 'anonymous'`**
   (`webgl-canvas.js:506`) — textures loaded from another origin (e.g. a CDN)
   throw a SecurityError at `texSubImage2D` even when the server sends CORS
   headers.

8. **Per-instance GL rebinding cost** (`webgl-canvas.js:340`) — copying every
   GL function/constant onto the instance creates hundreds of bound closures
   per canvas, and `@extends {WebGL2RenderingContext}` is a fiction for
   TypeScript consumers. Acceptable for a single canvas; worth documenting or
   replacing with prototype delegation.

9. **Fragile tri-state `allocated` field in `Texture`** — the
   `false → null → true` dance across `bindTexture`/`allocate` works but is
   easy to break; simplify to a boolean with an explicit bind step.

## Smaller items

10. **`static attribLocations = new Map()` used as a plain object**
    (`shader-program.js`) — everything writes expando properties and iterates
    with `for...in`; `bindAttribLocations()` documents a `Map` parameter but a
    real `Map` argument silently does nothing. Use a plain object consistently.

11. **Doc drift** — `createBuffer` documents `VertexBuffer` but returns
    `Buffer`; `getAttribLocation` documents `WebGLUniformLocation` but returns
    a number; `bindUniformBlock` documents returning `ShaderProgram` but
    returns `undefined`.

12. **Background color validated by length only** (`webgl-canvas.js:326`) —
    `'zzzzzz'` passes and produces `NaN` clear color values.

13. **`imageRendering = 'crisp-edges'`** — for pixel-art output,
    `'pixelated'` is the reliable cross-browser value.

14. **Orientation values `'strict'` and `'default'`** are in the typedef but
    never handled in `autoResizeCanvas`.

15. **Contradictory headless branch** — `init` throws when width/height are
    missing in non-fullscreen mode, yet `autoResizeCanvas` has a "headless
    mode" branch for that exact case (dead code).

16. **`console.log` of GL version on every init** — noisy for a library;
    gate or remove.

## Release hygiene

17. **`dist/` is stale** — the four fixed bugs are only in `src/`; run
    `pnpm all` to rebuild the bundle and type declarations.

18. **CHANGELOG placeholder** — top entry for v0.0.5 is `xadasd`; also
    version confusion between package.json (0.0.5) and the "v0.0.6" commit.

19. **Stray workspace files** — `pnpm-workspace.yaml` (untracked) and a
    package-local `pnpm-lock.yaml` inside `packages/froxel-gl/`; a workspace
    sub-package should have neither.

20. **No tests** — `"test": "echo Ok"`. The state cache, shader error paths,
    and resize math are all testable with a mock GL context.

21. **package.json lacks `"exports"` and `"sideEffects": false`** — both
    improve consumer bundler behavior. README is still a stub.
