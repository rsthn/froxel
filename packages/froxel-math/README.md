# Froxel Math Library

Small, fast 2D/3D math for the browser and Node.js. The math is written in C++ and compiled to
WebAssembly (wasi-sdk). It is exposed as TypeScript classes through [asyl](https://www.npmjs.com/package/asyl).
The `.wasm` is embedded in the bundle as a data URI, so there is no extra file to serve.

## Install

```sh
pnpm add froxel-math asyl
```

`asyl` (`>= 1.0.6`) is a peer dependency: it owns the WebAssembly memory shared by the Froxel packages.

## Usage

```js
import { init, Vec2, Rect, Mat4 } from 'froxel-math';

await init();                          // load the wasm module once, before any other call

const v = Vec2.alloc(3, 4);
v.scale(2).translate(1, 1);            // methods mutate in place and return `this`
console.log(v.x(), v.y(), v.mag());    // 7 9 11.40...

const r = Rect.alloc(0, 0, 10, 10);
r.union(5, 5, 20, 20);                 // -> (0, 0, 20, 20), center (10, 10)
r.intersects(15, 15, 30, 30);          // true

const m = Mat4.alloc().identity().translate(1, 2, 3).rotateY(Math.PI / 4).scale(2, 2, 2);

v.free(); r.free(); m.free();          // release the wasm memory
```

## API overview

| Class                  | Contents                                                                    |
|------------------------|-----------------------------------------------------------------------------|
| `Vec2`, `Vec3`, `Vec4` | set, add/sub/scale, dot, mag, unit, rotate, floor/ceil/trunc/fract, major/minor, equals/almost |
| `Rect`                 | x1, y1, x2, y2 plus a cached center: extend, union, intersection, contains, intersects, resize |
| `Mat3`                 | 2D affine transforms: identity, translate, rotate, scale, append, transpose, det, row/col |
| `Mat4`                 | 3D transforms: identity, translate, rotateX/Y/Z, scale, append, transpose, det, row/col |

The generated typings (`dist/froxel-math.d.ts`) document every method and overload.

### Memory model

- Objects live in WebAssembly memory. A JS object is a thin handle: `addr` is the pointer and `data`
  is a `Float32Array` view of the components.
- `Class.alloc(...)` allocates a new object, and `Class.materialize(addr)` wraps memory you already own
  (for example, a block from `asyl.alloc`).
- Nothing is garbage-collected: call `free()` when you are done, and do not use the object after that.
- Every value is stored as a 32-bit float.
- Matrices are **column-major**, as WebGL expects, so `data` can be passed directly to
  `gl.uniformMatrix4fv(loc, false, m.data)`.
- `append(other)` multiplies `this = this × other`.
- Predicates (`equals`, `almost`, `contains`, `intersects`, ...) return `boolean`.

## Development

| Script            | Does                                                                            |
|-------------------|---------------------------------------------------------------------------------|
| `pnpm build:core` | Compiles `src/*.cpp` to `src/froxel-math.wasm` (needs wasi-sdk at `/opt/wasi-sdk`) |
| `pnpm build:js`   | Bundles `src/main.ts` and the wasm into `dist/froxel-math.m.js` (parcel)          |
| `pnpm tsdoc`      | Generates `dist/froxel-math.d.ts`                                               |
| `pnpm build:all`  | All three of the above, in order                                                |
| `pnpm wat`        | Disassembles `src/froxel-math.wasm` to `src/froxel-math.wat` (needs wabt)        |
| `pnpm test`       | Runs the mocha tests in `test/`. They import the built `dist/` bundle, so build first |

## License

Apache-2.0
