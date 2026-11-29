// "You've tried it 2 times" -> "twice". People say once and twice.
const apply = require('./_apply.js');
apply('mile-marker-v2.html', [
  { name: 'times helper',
    from: `// What you have done on a road, in one line. It counts; it does not grade.`,
    to: `const timesWord = n => n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times';
// What you have done on a road, in one line. It counts; it does not grade.` },
  { name: 'tally',
    from: `  if (!rec.wins) return rec.runs === 1 ? "You've tried it once. You haven't made it yet." : "You've tried it " + rec.runs + " times. You haven't made it yet.";`,
    to: `  if (!rec.wins) return "You've tried it " + timesWord(rec.runs) + ". You haven't made it yet.";` },
  { name: 'tally wins',
    from: `  return (rec.wins === 1 ? 'Made it once' : 'Made it ' + rec.wins + ' times') + ' · '`,
    to: `  return 'Made it ' + timesWord(rec.wins) + ' · '` },
  { name: 'record none',
    from: `      : r.runs === 1 ? "You've tried this road once and haven't made it to " + dest + ' yet.'
                     : "You've tried this road " + r.runs + " times and haven't made it to " + dest + ' yet.');`,
    to: `      : "You've tried this road " + timesWord(r.runs) + " and haven't made it to " + dest + ' yet.');` },
  { name: 'record wins',
    from: `    parts.push("You've tried this road " + (r.runs === 1 ? 'once' : r.runs + ' times') + ' and made it ' + (r.wins === 1 ? 'once' : r.wins + ' times') + '.');`,
    to: `    parts.push("You've tried this road " + timesWord(r.runs) + ' and made it ' + timesWord(r.wins) + '.');` },
  { name: 'record Route 4',
    from: `recordNone: (runs) => runs === 1 ? "You've tried this road once and haven't reached the Divide yet." : "You've tried this road " + runs + " times and haven't reached the Divide yet.",`,
    to: `recordNone: (runs) => "You've tried this road " + timesWord(runs) + " and haven't reached the Divide yet.",` }
]);
