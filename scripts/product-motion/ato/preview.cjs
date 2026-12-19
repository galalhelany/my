// Build a portable offline reviewer from the same ES modules as the portfolio.
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');
const root = path.resolve(__dirname,'../../..');
const source = execFileSync(process.env.HAMDAN_ESBUILD || 'esbuild',[
  'scripts/product-motion/ato/review.js','--bundle','--format=iife',
  '--loader:.svg=text','--loader:.webp=dataurl','--minify','--legal-comments=inline'
],{cwd:root,encoding:'utf8',maxBuffer:8000000});
const template = fs.readFileSync(path.join(__dirname,'review.html'),'utf8');
const file = process.argv[2] || 'Arab Tourism Organization.html';
fs.writeFileSync(file,template.replace('/*__SOURCE__*/',()=>source));
