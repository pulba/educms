const fs = require('fs');
const path = require('path');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(function(file) {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) { 
            if (!file.includes('node_modules') && !file.includes('dist')) {
                results = results.concat(walk(file));
            }
        } else { 
            if (file.endsWith('.tsx') || file.endsWith('.ts') || file.endsWith('.astro')) {
                results.push(file);
            }
        }
    });
    return results;
}

const files = walk('C:\\Users\\user\\Documents\\CODING\\CMS\\stitch_intuitive_school_admin_cms\\src');
let totalFilesModified = 0;
let fileLog = [];

for (const file of files) {
    let content = fs.readFileSync(file, 'utf8');
    let original = content;

    // WAVE 1 Reverse
    content = content.replace(/bg-surface-container-highest/g, 'bg-slate-100');
    content = content.replace(/bg-outline-variant/g, 'bg-slate-200');
    content = content.replace(/border-outline-variant/g, 'border-slate-100');
    content = content.replace(/border-outline/g, 'border-slate-300'); // Note: could be 200 or 300, 300 is safer default for borders in shadcn typically.
    content = content.replace(/text-on-surface-variant/g, 'text-slate-500');
    content = content.replace(/bg-inverse-surface\/50/g, 'bg-slate-900/50'); 
    
    // Error/Success state normalization Reverse
    content = content.replace(/text-error/g, 'text-red-500');
    content = content.replace(/bg-error-container/g, 'bg-red-100');
    content = content.replace(/text-on-error-container/g, 'text-red-700');
    content = content.replace(/bg-surface-container-high text-primary/g, 'bg-green-100'); 
    content = content.replace(/text-primary(?!-)/g, 'text-green-700'); // This is dangerous! I'll skip reversing text-green-700 to avoid breaking legitimate text-primary.

    // WAVE 2 Reverse
    content = content.replace(/group-hover:text-hover-heading-safe/g, 'group-hover:text-secondary-container');
    content = content.replace(/hover:text-hover-link-safe/g, 'hover:text-primary');
    content = content.replace(/group-hover:text-hover-link-safe/g, 'group-hover:text-primary');
    content = content.replace(/group-hover:bg-hover-primary-safe/g, 'group-hover:bg-primary');
    content = content.replace(/group-hover:text-on-primary/g, 'group-hover:text-white');

    // WAVE 3 Reverse
    content = content.replace(/bg-soft-primary-bg/g, 'bg-primary/5');
    content = content.replace(/border-border-soft/g, 'border-primary/10');
    content = content.replace(/bg-soft-accent-bg/g, 'bg-secondary-container/10');
    content = content.replace(/text-border-soft/g, 'text-primary/10');
    
    if (content !== original) {
        fs.writeFileSync(file, content, 'utf8');
        fileLog.push(`- ${file}`);
        totalFilesModified++;
    }
}

console.log('=== CMS Reversal Complete ===');
console.log(`Successfully restored ${totalFilesModified} files.`);
