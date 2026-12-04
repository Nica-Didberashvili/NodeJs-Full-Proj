import { readFile } from 'node:fs/promises';

console.time('sequential');
await readFile('a.txt', 'utf8');
await readFile('b.txt', 'utf8');
console.timeEnd('sequential');

console.time('parallel');
await Promise.all([
  readFile('a.txt', 'utf8'),
  readFile('b.txt', 'utf8'),
]);
console.timeEnd('parallel');