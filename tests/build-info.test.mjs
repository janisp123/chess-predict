import {test} from 'node:test';
import assert from 'node:assert/strict';
import {formatBuildId} from '../src/build-info.mjs';

test('build IDs use Riga wall time, including midnight and summer offsets',()=>{
  assert.equal(formatBuildId(new Date('2026-12-04T09:34:11Z')),'public_v1_04122026_11.34');
  assert.equal(formatBuildId(new Date('2026-07-07T21:05:59Z')),'public_v1_08072026_00.05');
});
