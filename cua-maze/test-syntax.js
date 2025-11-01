// Simple syntax validation script
const fs = require('fs');
const path = require('path');

const jsFiles = [
    'js/utils.js',
    'js/player.js',
    'js/enemies.js',
    'js/crypto.js',
    'js/game.js'
];

console.log('🦀 Cua Maze - Syntax Validation\n');

let allValid = true;

jsFiles.forEach(file => {
    try {
        const code = fs.readFileSync(path.join(__dirname, file), 'utf8');
        // Try to parse the code
        new Function(code);
        console.log(`✅ ${file} - Syntax OK`);
    } catch (error) {
        console.log(`❌ ${file} - Syntax Error:`);
        console.log(`   ${error.message}`);
        allValid = false;
    }
});

console.log('\n' + '='.repeat(50));
if (allValid) {
    console.log('✅ All JavaScript files have valid syntax!');
    console.log('🎮 Game is ready to play!');
    console.log('\n📝 To play:');
    console.log('   1. Open index.html in a web browser');
    console.log('   2. Or use: python3 -m http.server 8000');
    console.log('   3. Then visit: http://localhost:8000');
} else {
    console.log('❌ Some files have syntax errors. Please fix them.');
    process.exit(1);
}
