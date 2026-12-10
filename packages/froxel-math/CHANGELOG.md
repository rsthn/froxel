# v0.0.8

#### Package
- Added an `exports` field with a `"."` entry (`types`, `import`, `default`), so `import 'froxel-math'` resolves in Node as well as in bundlers.
- Added a `main` fallback pointing to the same build.

<br/>

# v0.0.7 - Dec 8 2026

#### Fixes
- `Mat3` / `Mat4` `append` now works when a matrix is appended to itself.
- `Rect` keeps its center in sync, and `union` works after a reset.
- `trunc` / `fract` truncate correctly; `Vec3` / `Vec4` `major` / `minor` break ties the same way as `Vec2`.

#### API
- Predicates (`equals`, `almost`, `isZero`, `contains`, `intersects`, `isRight`, …) return real booleans instead of 0/1. `Rect.intersects` is now typed as `boolean`.
- Added `set(value)` to `Vec2`, `Vec3` and `Vec4`, to set every component to one value.
- The `sz` argument of `Mat4.scale` is optional (defaults to 1).

#### Package
- Full README.

<br/>

# v0.0.6 - Jul 14 2026

#### QoL
- Added support for Vec3 class.
- Updated all unit tests to complete full coverage.
- Fixed minor bugs with asyl interoperability.

<br/>

# v0.0.3 - Jun 25 2023

#### Global
- Updated all source files to include `materialize`, a special function that creates an object at a specified memory location.
- Updated unit tests to ensure materialization works as expected.
- Now compiling with option `-nostdlib` to be compatible with asyl.

<br/>

# v0.0.1 - Sep 28 2022

#### Mat4
- Added Mat4 class, C++ bindings and unit tests.

#### Mat3
- Added Mat3 class, C++ bindings and unit tests.
- Added `col` and `row` methods to Mat3, to manipulate columns and rows respectively.
- Fixed bug in Mat3 causing temp matrices not to be set to identity.

#### Rect
- Added support for Rect objects (rectangles).

#### Vec4
- Added Vec4 class, improved unit tests and added direct access to vector components.
