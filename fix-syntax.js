const fs = require('fs');

const filesToFix = [
  'src/app/budget/page.tsx',
  'src/app/dashboard/page.tsx',
  'src/app/fire/page.tsx',
  'src/app/settings/page.tsx'
];

filesToFix.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(/style=\{\{,/g, "style={{");
  fs.writeFileSync(file, content);
});
console.log('Fixed syntax errors in 4 files');
