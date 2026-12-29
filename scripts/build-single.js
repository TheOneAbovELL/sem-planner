// Packs the app into one HTML file that opens offline by double click.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

let html = read('index.html')
  .replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\r?\n/g, '')
  .replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\r?\n/, '')
  .replace('<link rel="stylesheet" href="css/app.css">', () => '<style>\n' + read('css/app.css') + '</style>');
html = html.replace(/<script src="(js\/[a-z]+\.js)"><\/script>/g, (_, f) => '<script>\n' + read(f) + '</script>');

fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist', 'sem-planner.html'), html);
console.log('dist/sem-planner.html written');
