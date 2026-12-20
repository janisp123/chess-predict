import {execFileSync} from 'node:child_process';
import {defineConfig} from 'vite';
import {formatBuildId} from './src/build-info.mjs';

const shaPattern = /^[0-9a-f]{40}$/;
const root = new URL('.', import.meta.url);
function git(...args) {
  return execFileSync('git', args, {cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']}).trim();
}
function sourceBuild() {
  const declared = process.env.CHECKED_SOURCE;
  try {
    if (git('status', '--porcelain', '--untracked-files=normal')) {
      if (declared) throw new Error('Checked release checkout must be clean');
      return null;
    }
    const source = declared ?? git('rev-parse', 'HEAD');
    if (!shaPattern.test(source) || git('rev-parse', source+'^{tree}') !== git('rev-parse', 'HEAD^{tree}')) {
      throw new Error('Build source and checkout trees differ');
    }
    const commitTime = Number(git('show', '-s', '--format=%ct', source));
    if (!Number.isSafeInteger(commitTime) || commitTime <= 0) throw new Error('Invalid source timestamp');
    return {source, id: formatBuildId(new Date(commitTime * 1000))};
  } catch (error) {
    if (declared) throw error;
    return null;
  }
}
export default defineConfig(({command}) => {
  const build = command === 'build' ? sourceBuild() : null;
  return {plugins: [{
    name: 'chess-checked-build-info',
    transformIndexHtml() {
      if (!build) return;
      return [{tag:'meta', attrs:{name:'chess-build-info', content:build.id, 'data-source':build.source}, injectTo:'head'}];
    },
  }]};
});
