// froxel-math's package.json only has a "module" field, which Node ignores, so `import ... from 'froxel-math'`
// cannot be resolved in Node. Map it to the package's built module file. Loaded through `node-option` in .mocharc.json.

import { registerHooks } from 'node:module';
import { realpathSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const target = pathToFileURL(realpathSync(fileURLToPath(
    new URL('../../node_modules/froxel-math/dist/froxel-math.m.js', import.meta.url)
))).href;

registerHooks({
    resolve (specifier, context, nextResolve) {
        if (specifier === 'froxel-math')
            return { url: target, format: 'module', shortCircuit: true };
        return nextResolve(specifier, context);
    }
});
