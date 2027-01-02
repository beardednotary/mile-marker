// ?setup=short content, added scene by scene (2027-01-01). Same contract as _apply.js: every
// target must be found exactly once or nothing is written, and the file's own newline is kept.
//
//   brief(file, [{ id, brief, after, choices: { '<choice text as in source>': after } }, ...])
//
// brief / after / each choice's after is an array of strings (written out as JS string
// literals) or { fn: '<JS source>' } for text that reads the run. A scene is the block from
// "\n  <id>: {" to the next "\n  }," at the same indent; brief and after go on the line above
// its "    choices: [", and a choice's after goes just before that choice's `type:`.
const fs = require('fs'), path = require('path'), crypto = require('crypto');

const lit = (v, ind) => {
  if (v && v.fn) return v.fn.trim();
  if (!Array.isArray(v)) throw new Error('brief/after must be an array or { fn }');
  if (v.length === 1 && v[0].length < 90) return '[' + JSON.stringify(v[0]) + ']';
  return '[\n' + v.map(s => ind + '  ' + JSON.stringify(s)).join(',\n') + '\n' + ind + ']';
};

module.exports = function brief(relFile, specs) {
  const FILE = path.join(__dirname, '..', '..', ...relFile.split('/'));
  const raw = fs.readFileSync(FILE, 'utf8');
  const NL = raw.includes('\r\n') ? '\r\n' : '\n';
  let src = raw.replace(/\r\n/g, '\n');
  const fail = (m) => { console.error('BRIEF ' + relFile + ': ' + m); process.exit(1); };
  for (const sp of specs) {
    const head = '\n  ' + sp.id + ': {\n';
    const a = src.indexOf(head);
    if (a < 0 || src.indexOf(head, a + 1) >= 0) fail(sp.id + ' not found exactly once');
    const b = src.indexOf('\n  },', a + head.length);
    if (b < 0) fail(sp.id + ': no end of scene');
    let block = src.slice(a, b);
    if (sp.brief && /\n    brief:/.test(block)) fail(sp.id + ' already has a brief');
    if (sp.after && /\n    after:/.test(block)) fail(sp.id + ' already has an after');
    let ins = '';
    if (sp.brief) ins += '    brief: ' + lit(sp.brief, '    ') + ',\n';
    if (sp.after) ins += '    after: ' + lit(sp.after, '    ') + ',\n';
    if (ins) {
      const ch = block.split('\n    choices: [').length - 1;
      if (ch !== 1) fail(sp.id + ': "choices: [" found ' + ch + ' times');
      block = block.replace('\n    choices: [', () => '\n' + ins + '    choices: [');
    }
    for (const [text, after] of Object.entries(sp.choices || {})) {
      const key = '{ text: ' + JSON.stringify(text) + ',';
      const key2 = '{ text: "' + text + '",';            // source that escapes quotes itself
      const k = block.split(key).length - 1 === 1 ? key : (block.split(key2).length - 1 === 1 ? key2 : null);
      if (!k) fail(sp.id + ': choice "' + text + '" not found exactly once');
      const at = block.indexOf(k);
      const t = block.indexOf(' type: "', at);
      const nextChoice = block.indexOf('{ text: ', at + k.length);
      if (t < 0 || (nextChoice >= 0 && t > nextChoice)) fail(sp.id + ': choice "' + text + '" has no type:');
      const end = nextChoice >= 0 ? nextChoice : block.length;
      if (/\bafter: /.test(block.slice(at, end))) fail(sp.id + ': choice "' + text + '" already has an after');
      block = block.slice(0, t) + ' after: ' + lit(after, '        ').replace(/\n/g, '\n') + ',' + block.slice(t);
    }
    src = src.slice(0, a) + block + src.slice(b);
    console.log('  ok  ' + sp.id);
  }
  const out = src.replace(/\n/g, NL);
  fs.writeFileSync(FILE, out);
  console.log('       ' + relFile + '  md5 ' + crypto.createHash('md5').update(out).digest('hex'));
};
