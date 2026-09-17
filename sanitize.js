const fs = require('fs');
const path = require('path');
const filePath = path.join('c:/xampp/htdocs/bukusaku', 'components/modals/ModalInputManual.tsx');
let code = fs.readFileSync(filePath, 'utf8');

// Replace any form-feed or weird characters before 'lex'
code = code.replace(/className=\{[\x00-\x1F\x7F]*lex/g, 'className={`flex');

// Also make sure it properly closes template literals or strings
code = code.replace(
  'className={`flex flex-col items-center gap-1.5 transition-transform active:scale-90 ${category === cat.name ? "opacity-100" : "opacity-40 hover:opacity-60"}`}',
  'className={`flex flex-col items-center gap-1.5 transition-transform active:scale-90 ${category === cat.name ? "opacity-100" : "opacity-40 hover:opacity-60"}`}'
);

// General cleanup of control characters in className attributes
code = code.replace(/className=\{[\x0c]/g, 'className={`');

fs.writeFileSync(filePath, code, 'utf8');
console.log('Sanitized successfully');
