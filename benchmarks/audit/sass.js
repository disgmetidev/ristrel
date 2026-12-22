import * as sass2 from 'sass';
import * as sass1 from 'sass-v1';
import { bootstrapDir, save } from './lib.js';

function compile(compiler) {
  const warnings = {};
  const logger = {
    warn(message, { deprecationType }) {
      const id = deprecationType?.id ?? 'other';
      warnings[id] = (warnings[id] ?? 0) + 1;
    },
  };
  const version = compiler.info.split('\t')[1];
  try {
    compiler.compile(`${bootstrapDir}scss/bootstrap.scss`, { logger, verbose: true, quietDeps: false });
    return { version, compiled: true, warnings };
  } catch (error) {
    return { version, compiled: false, warnings, error: error.message.split('\n')[0] };
  }
}

save('sass', [compile(sass1), compile(sass2)]);
