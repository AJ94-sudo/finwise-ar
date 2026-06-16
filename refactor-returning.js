const fs = require('fs');
const path = require('path');

function replaceInDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      replaceInDir(fullPath);
    } else if (fullPath.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      
      // Fix any duplicated payload fields that my bad replace caused!
      content = content.replace(/userId,\n\s*name, type,\n\s*targetAmount: Number\(targetAmount\),\n\s*currentAmount: currentAmount \? Number\(currentAmount\) : 0,\n\s*userId,\n\s*name, type,\n\s*targetAmount: Number\(targetAmount\),\n\s*currentAmount: currentAmount \? Number\(currentAmount\) : 0,/g, 'userId,\n      name, type,\n      targetAmount: Number(targetAmount),\n      currentAmount: currentAmount ? Number(currentAmount) : 0,');
      
      content = content.replace(/userId,\n\s*name,\n\s*baseSalary: finalSalary,\n\s*bonusMonth: bonusMonth \? Number\(bonusMonth\) : null,\n\s*bonusPct:\s*bonusPct\s*\? Number\(bonusPct\)\s*: 0,\n\s*isTeacher:\s*Boolean\(isTeacher\),\n\s*teacherGrade: teacherGrade \? String\(teacherGrade\) as unknown as number : null,\n\s*teacherStep:\s*teacherStep\s*\? Number\(teacherStep\)\s*: null,\n\s*allowances:\s*allowances\s*\? Number\(allowances\)\s*: 0,\n\s*userId,\n\s*name,\n\s*baseSalary: finalSalary,\n\s*bonusMonth: bonusMonth \? Number\(bonusMonth\) : null,\n\s*bonusPct:\s*bonusPct\s*\? Number\(bonusPct\)\s*: 0,\n\s*isTeacher:\s*Boolean\(isTeacher\),\n\s*teacherGrade: teacherGrade \? String\(teacherGrade\) as unknown as number : null,\n\s*teacherStep:\s*teacherStep\s*\? Number\(teacherStep\)\s*: null,\n\s*allowances:\s*allowances\s*\? Number\(allowances\)\s*: 0,/g, 'userId,\n      name,\n      baseSalary: finalSalary,\n      bonusMonth: bonusMonth ? Number(bonusMonth) : null,\n      bonusPct:   bonusPct   ? Number(bonusPct)   : 0,\n      isTeacher:  Boolean(isTeacher),\n      teacherGrade: teacherGrade ? String(teacherGrade) as unknown as number : null,\n      teacherStep:  teacherStep  ? Number(teacherStep)  : null,\n      allowances:   allowances   ? Number(allowances)   : 0,');
      
      if (content.includes('.returning().get()')) {
        content = content.replace(/\.returning\(\)\.get\(\)/g, '.returning()');
        // Fix the line below to access [0]
        content = content.replace(/NextResponse\.json\(result\)/g, 'NextResponse.json(result[0])');
        content = content.replace(/NextResponse\.json\(enrichSource\(result\)\)/g, 'NextResponse.json(enrichSource(result[0]))');
        content = content.replace(/NextResponse\.json\(result, \{ status: 201 \}\)/g, 'NextResponse.json(result[0], { status: 201 })');
        content = content.replace(/NextResponse\.json\(enrichSource\(result\), \{ status: 201 \}\)/g, 'NextResponse.json(enrichSource(result[0]), { status: 201 })');
        fs.writeFileSync(fullPath, content);
        console.log('Fixed', fullPath);
      } else if (content.includes('userId,') && content.includes('name, type,')) {
         // just write in case we fixed duplicates
         fs.writeFileSync(fullPath, content);
      }
    }
  }
}
replaceInDir(path.join(__dirname, 'src/app/api'));
console.log('Done');
