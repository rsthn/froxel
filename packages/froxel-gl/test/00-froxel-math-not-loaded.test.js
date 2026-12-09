// Runs first (files are sorted): froxel-math's init() cannot be undone, so this is the only point where it has not run yet.

import assert from 'node:assert/strict';
import './support/env.js';
import { WebGLCanvas } from '../src/main.js';

describe('WebGLCanvas before froxel-math is loaded', () => {
    it('throws a clear error', () => {
        assert.throws(() => new WebGLCanvas(), /froxel-math is not loaded/);
    });
});
