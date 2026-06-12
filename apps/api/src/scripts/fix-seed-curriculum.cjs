const fs = require('fs');
let c = fs.readFileSync('e:/K12/apps/api/src/scripts/seed_curriculum.ts', 'utf8');
c = c.replaceAll('schoolId', 'organizationId');
c = c.replaceAll('School', 'Organization');
c = c.replaceAll('schoolExists', 'orgExists');
fs.writeFileSync('e:/K12/apps/api/src/scripts/seed_curriculum.ts', c);
console.log('seed_curriculum fixed');
