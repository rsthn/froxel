// Pins down the current projection behaviour (see AUDIT.md #8), so a later change shows exactly what moved.

import assert from 'node:assert/strict';
import './support/env.js';
import { init, Mat4 } from 'froxel-math';
import { Utils } from '../src/main.js';

/** Transforms (x, y, z, 1) by a column-major matrix and returns normalized device coordinates. */
function project (m, x, y, z)
{
    const d = m.data;
    const w = d[3]*x + d[7]*y + d[11]*z + d[15];
    return [
        (d[0]*x + d[4]*y + d[8]*z + d[12]) / w,
        (d[1]*x + d[5]*y + d[9]*z + d[13]) / w,
        (d[2]*x + d[6]*y + d[10]*z + d[14]) / w,
    ];
}

function assertClose (actual, expected)
{
    actual.forEach((value, i) => assert.ok(Math.abs(value - expected[i]) < 1e-5, `${actual} != ${expected}`));
}

describe('Utils', () => {
    let m;

    before(async () => {
        await init();
        m = Mat4.alloc();
    });

    after(() => m.free());

    describe('setOrtho3D', () => {
        it('maps the view volume corners to x/y in [-1, 1] and depth to [0, 1]', () => {
            Utils.setOrtho3D(m, 0, 800, 0, 600, 0, 100);
            assertClose(project(m, 0, 0, 0), [-1, 1, 0]);
            assertClose(project(m, 800, 600, 100), [1, -1, 1]);
            assertClose(project(m, 400, 300, 50), [0, 0, 0.5]);
        });
    });

    describe('setPerspective', () => {
        it('maps near to depth 0 and far to depth 1', () => {
            Utils.setPerspective(m, 90, 2, 1, 100);
            assertClose(project(m, 0, 0, 1), [0, 0, 0]);
            assertClose(project(m, 0, 0, 100), [0, 0, 1]);
        });

        it('uses fieldOfView as the horizontal angle and aspectRatio as width / height', () => {
            Utils.setPerspective(m, 90, 2, 1, 100);
            // 90° horizontal: x = z sits on the right edge. Aspect 2: the top edge is at y = z / 2.
            assertClose(project(m, 10, 0, 10).slice(0, 2), [1, 0]);
            assertClose(project(m, 0, 5, 10).slice(0, 2), [0, 1]);
        });
    });
});
