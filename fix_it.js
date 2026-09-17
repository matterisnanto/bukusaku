const fs = require('fs');
const p = 'components/modals/ModalInputManual.tsx';
let c = fs.readFileSync(p, 'utf8');
c = c.replace(/className=\{[\x00-\x1F\x7F]*lex/g, 'className={`flex');
fs.writeFileSync(p, c, 'utf8');
console.log('Fixed');
