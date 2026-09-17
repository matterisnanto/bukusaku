const fs = require('fs');
const p = 'components/modals/ModalInputManual.tsx';
let c = fs.readFileSync(p, 'utf8');

// Replace control characters globally
c = c.replace(/[\x00-\x1F\x7F]/g, '');

// Ensure template literal is closed and valid
if (!c.endsWith('}')) {
  c = c + '}';
}

fs.writeFileSync(p, c, 'utf8');
console.log('Fixed file');
