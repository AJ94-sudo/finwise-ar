const fs = require('fs');
const file = 'src/app/transactions/import/page.tsx';
let content = fs.readFileSync(file, 'utf8');

// Fix border: \`...
content = content.replace(/\\`/g, '`');
// Fix \${
content = content.replace(/\\\$\{/g, '${');

fs.writeFileSync(file, content);
console.log('Fixed backslash escapes');
