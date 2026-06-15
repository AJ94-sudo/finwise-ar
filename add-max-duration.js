const fs = require('fs');

const files = [
  'src/app/api/advisor/route.ts',
  'src/app/api/scanner/route.ts',
  'src/app/api/parse-bank-statement/route.ts'
];

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  if (!content.includes('maxDuration')) {
    content = "export const maxDuration = 60;\n" + content;
    fs.writeFileSync(file, content);
  }
});
console.log('Added maxDuration to API routes');
