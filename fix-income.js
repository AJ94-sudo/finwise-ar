const fs = require('fs');

let content = fs.readFileSync('src/app/api/income/route.ts', 'utf8');

content = content.replace(/userId,\n\s*name,\n\s*baseSalary: finalSalary,\n\s*userId,\n\s*name,\n\s*baseSalary: finalSalary,\n\s*bonusMonth: bonusMonth \? Number\(bonusMonth\) : null,\n\s*bonusPct:\s*bonusPct\s*\? Number\(bonusPct\)\s*: 0,\n\s*isTeacher:\s*Boolean\(isTeacher\),\n\s*teacherGrade: teacherGrade \? String\(teacherGrade\) as unknown as number : null,\n\s*teacherStep:\s*teacherStep\s*\? Number\(teacherStep\)\s*: null,\n\s*allowances:\s*allowances\s*\? Number\(allowances\)\s*: 0,/g, 'userId,\n      name,\n      baseSalary: finalSalary,\n      bonusMonth: bonusMonth ? Number(bonusMonth) : null,\n      bonusPct:   bonusPct   ? Number(bonusPct)   : 0,\n      isTeacher:  Boolean(isTeacher),\n      teacherGrade: teacherGrade ? String(teacherGrade) as unknown as number : null,\n      teacherStep:  teacherStep  ? Number(teacherStep)  : null,\n      allowances:   allowances   ? Number(allowances)   : 0,');

fs.writeFileSync('src/app/api/income/route.ts', content);
console.log('Fixed income/route.ts');
