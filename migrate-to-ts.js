// ═══════════════════════════════════════════
//  BR-GEEK — TypeScript Error Fixer
//  Rodar: node fix-ts.js
// ═══════════════════════════════════════════

const fs = require('fs');
const path = require('path');

const TS_DIR = path.join(__dirname, 'ts');
let totalFixes = 0;

function fixFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf-8');
  const original = content;
  let fixes = 0;

  // ── 1. Fix reference path (arquivos em ts/ e ts/pages/) ──
  const depth = filePath.includes('pages') ? '..' : '.';
  content = content.replace(
    /\/\/\/ <reference path="\.\.\/types\/global\.d\.ts" \/>/g,
    `/// <reference path="${depth}/types/global.d.ts" />`
  );

  // ── 2. Fix getElementById + .value ──
  // Padrão: (document.getElementById("x") || {}).value
  content = content.replace(
    /$$document\.getElementById\(["']([^"']+)["']$$ \|\| \{\}\)\.value/g,
    `(document.getElementById("$1") as HTMLInputElement)?.value`
  );

  // ── 3. Fix getElementById?.value ──
  content = content.replace(
    /document\.getElementById$$["']([^"']+)["']$$\?\.value/g,
    `(document.getElementById("$1") as HTMLInputElement)?.value`
  );

  // ── 4. Fix getElementById().value sem cast ──
  content = content.replace(
    /document\.getElementById$$["']([^"']+)["']$$\.value/g,
    `(document.getElementById("$1") as HTMLInputElement).value`
  );

  // ── 5. Fix .src em HTMLElement ──
  // Padrão: var x = document.getElementById("y") ... x.src = ...
  content = content.replace(
    /(\w+)\.src\s*=/g,
    (match, varName) => {
      if (['window', 'document', 'location'].includes(varName)) return match;
      return match;
    }
  );

  // ── 6. Fix e.target.files ──
  content = content.replace(
    /e\.target\.files/g,
    '(e.target as HTMLInputElement).files'
  );

  // ── 7. Fix e.target.result ──
  content = content.replace(
    /ev\.target\.result/g,
    '(ev.target as FileReader).result'
  );

  // ── 8. Fix btn.disabled ──
  content = content.replace(
    /(\w+)\.disabled\s*=/g,
    (match, varName) => {
      if (['window', 'document'].includes(varName)) return match;
      return `(${varName} as HTMLButtonElement).disabled =`;
    }
  );

  // ── 9. Fix btn.style ──
  content = content.replace(
    /(\w+)\.style\.(\w+)\s*=/g,
    (match, varName, prop) => {
      if (['window', 'document'].includes(varName)) return match;
      return `(${varName} as HTMLElement).style.${prop} =`;
    }
  );

  // ── 10. Fix querySelectorAll forEach style ──
  content = content.replace(
    /\.forEach$$function\((\w+)$$\s*\{[^}]*?\1\.style\./g,
    (match) => match.replace(/(\w+)\.style\./g, '($1 as HTMLElement).style.')
  );

  // ── 11. Fix window.mp / window.MercadoPago ──
  content = content.replace(
    /window\.mp\b/g,
    '(window as any).mp'
  );
  content = content.replace(
    /window\.MercadoPago/g,
    '(window as any).MercadoPago'
  );
  content = content.replace(
    /new MercadoPago$$/g,
    'new (window as any).MercadoPago('
  );

  // ── 12. Fix window.generatePlaceholderImage ──
  content = content.replace(
    /window\.generatePlaceholderImage/g,
    '(window as any).generatePlaceholderImage'
  );

  // ── 13. Fix e.target.tagName ──
  content = content.replace(
    /e\.target\.tagName/g,
    '(e.target as HTMLElement).tagName'
  );

  // ── 14. Fix node.tagName / node.src / node.remove ──
  content = content.replace(
    /(\w+)\.tagName\s*===/g,
    '(1 as HTMLElement).tagName ==='
  );

  // ── 15. Fix .getAttribute() nullable ──
  content = content.replace(
    /\.getAttribute\(["']([^"']+)["']\)$$\.indexOf/g,
    `.getAttribute("$1")?.indexOf`
  );

  // ── 16. Fix pageUrls.push / results.push (never type) ──
  content = content.replace(
    /var (\w+) = $$;\s*\n(\s*)(.*\.push\()/g,
    'var $1: any[] = [];\n$2$3'
  );

  // ── 17. Fix const x = [] that gets pushed ──
  content = content.replace(
    /const (\w+) = \[\]$$;/g,
    'const $1: any[] = [];'
  );

  // ── 18. Fix WorkDetailPage duplicate ──
  // Se o arquivo work.ts e detail.ts declaram WorkDetailPage
  if (filePath.includes('work.ts')) {
    content = content.replace(
      /const WorkDetailPage: Record<string, any> = \{/,
      'const WorkDetailPage2: Record<string, any> = {'
    );
    content = content.replace(
      /WorkDetailPage\.(?!2)/g,
      'WorkDetailPage2.'
    );
  }

  // ── 19. Fix Utils redeclare ──
  if (filePath.includes('utils.ts')) {
    content = content.replace(
      /\/\/\/ <reference path=".*global\.d\.ts" \/>/,
      '// Utils implementation (declared in global.d.ts)'
    );
  }

  // ── 20. Fix update.id no shop ──
  content = content.replace(
    /update\.id\s*=/g,
    '(update as any).id ='
  );

  // ── 21. Fix el.value com HTMLElement ──
  content = content.replace(
    /(\w+)\.value\s*=/g,
    (match, varName) => {
      if (['window', 'document', 'this'].includes(varName)) return match;
      return `(${varName} as HTMLInputElement).value =`;
    }
  );

  // ── 22. Fix Node → HTMLElement em querySelector ──
  content = content.replace(
    /\.forEach$$function\((\w+): Element$$/g,
    '.forEach(function($1: HTMLElement)'
  );

  // ── 23. Fix (input ? input.value : "") ──
  content = content.replace(
    /$$(\w+) \? \1\.value : ""$$/g,
    `($1 ? ($1 as HTMLInputElement).value : "")`
  );

  // ── 24. Fix badge push never[] ──
  content = content.replace(
    /var (\w+) = \[\];\s*\n((?:.*\n)*?)\s*\1\.push$$\{/g,
    (match, varName, middle) => {
      return `var {varName}: any[] = [];\n${middle}  ${varName}.push({`;
    }
  );

  // ── 25. Fix this.style em callbacks ──
  content = content.replace(
    /function\(\)$$\s*\{\s*this\.style\./g,
    'function(this: HTMLElement) { this.style.'
  );

  // ── 26. Fix e.originalEvent ──
  content = content.replace(
    /e\.originalEvent/g,
    '(e as any).originalEvent'
  );

  if (content !== original) {
    fs.writeFileSync(filePath, content);
    fixes = 1;
    totalFixes++;
    console.log('✅', path.relative(__dirname, filePath));
  }
}

function walk(dir) {
  fs.readdirSync(dir).forEach(function(file) {
    const full = path.join(dir, file);
    if (fs.statSync(full).isDirectory()) {
      walk(full);
    } else if (file.endsWith('.ts')) {
      fixFile(full);
    }
  });
}

console.log('\n🔧 BR-GEEK — TypeScript Fixer\n');
walk(TS_DIR);
console.log('\n══════════════════════════════════════');
console.log('✅ ' + totalFixes + ' arquivos corrigidos!');
console.log('══════════════════════════════════════');
console.log('💡 Roda: npx tsc --noEmit');
console.log('💡 Se sobrar erro, me manda!\n');