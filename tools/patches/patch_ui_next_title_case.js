// Routes 3 and 4 write their stops in lower case ("the sea wall", "a motel lot, 6:41 AM"): fine as a
// small line, wrong as a heading. The heading capitalises its first letter; the text is unchanged.
const apply = require('./_apply.js');
apply('mile-marker-v2.html', [
  { name: 'heading starts with a capital',
    from: `html.ui-next #scene-header .location-dot { display: none; }`,
    to: `html.ui-next #scene-header .location-dot { display: none; }
html.ui-next #location-name .loc-stop::first-letter { text-transform: uppercase; }` }
]);
