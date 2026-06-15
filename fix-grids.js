const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) { 
      results = results.concat(walk(file));
    } else if (file.endsWith('.tsx') || file.endsWith('.ts')) { 
      results.push(file);
    }
  });
  return results;
}

const files = walk('./src/app').concat(walk('./src/components'));

let count = 0;
files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let original = content;

  // Replace 1fr 1fr
  content = content.replace(/gridTemplateColumns:\s*['"]1fr 1fr['"]/g, "gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))'");
  
  // Replace repeat(2, 1fr)
  content = content.replace(/gridTemplateColumns:\s*['"]repeat\(2,\s*1fr\)['"]/g, "gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))'");

  // Replace repeat(3, 1fr)
  content = content.replace(/gridTemplateColumns:\s*['"]repeat\(3,\s*1fr\)['"]/g, "gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))'");

  // Replace repeat(4, 1fr)
  content = content.replace(/gridTemplateColumns:\s*['"]repeat\(4,\s*1fr\)['"]/g, "gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))'");
  
  // Replace 1fr 1fr 1fr
  content = content.replace(/gridTemplateColumns:\s*['"]1fr 1fr 1fr['"]/g, "gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))'");

  // Note: we'll handle 2fr 1fr and others via css classes, by manually editing them or replacing them here
  content = content.replace(/style=\{\{\s*display:\s*['"]grid['"],\s*gridTemplateColumns:\s*['"]2fr 1fr['"]/g, "className=\"grid-2-1\" style={{");
  content = content.replace(/style=\{\{\s*display:\s*['"]grid['"],\s*gridTemplateColumns:\s*['"]1fr 2fr['"]/g, "className=\"grid-1-2\" style={{");
  content = content.replace(/style=\{\{\s*display:\s*['"]grid['"],\s*gridTemplateColumns:\s*['"]1fr 3fr['"]/g, "className=\"grid-1-3\" style={{");

  if (content !== original) {
    fs.writeFileSync(file, content);
    count++;
  }
});
console.log('Fixed grids in ' + count + ' files');
