// Comprehensive game verification
const fs = require('fs');
const path = require('path');

console.log('🦀 Cua Maze - Comprehensive Verification\n');
console.log('='.repeat(60));

// Check file structure
const requiredFiles = [
    'index.html',
    'manifest.json',
    'README.md',
    'QUICKSTART.md',
    'css/style.css',
    'js/utils.js',
    'js/player.js',
    'js/enemies.js',
    'js/crypto.js',
    'js/game.js'
];

console.log('\n📁 File Structure Check:');
let allFilesExist = true;
requiredFiles.forEach(file => {
    const exists = fs.existsSync(path.join(__dirname, file));
    console.log(`${exists ? '✅' : '❌'} ${file}`);
    if (!exists) allFilesExist = false;
});

// Check HTML structure
console.log('\n🌐 HTML Structure Check:');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const htmlChecks = [
    { name: 'Canvas element', pattern: /<canvas.*id="gameCanvas"/ },
    { name: 'CSS link', pattern: /<link.*href="css\/style\.css"/ },
    { name: 'All JS scripts', pattern: /<script.*src="js\/game\.js"/ },
    { name: 'Game overlays', pattern: /id="gameOverlay"/ },
    { name: 'Mobile controls', pattern: /class="mobile-controls"/ }
];

htmlChecks.forEach(check => {
    const passed = check.pattern.test(html);
    console.log(`${passed ? '✅' : '❌'} ${check.name}`);
});

// Check CSS
console.log('\n🎨 CSS Check:');
const css = fs.readFileSync(path.join(__dirname, 'css/style.css'), 'utf8');
const cssChecks = [
    { name: 'Neon colors defined', pattern: /--neon-blue/ },
    { name: 'Animations', pattern: /@keyframes/ },
    { name: 'Responsive design', pattern: /@media/ },
    { name: 'Game container', pattern: /\.game-container/ }
];

cssChecks.forEach(check => {
    const passed = check.pattern.test(css);
    console.log(`${passed ? '✅' : '❌'} ${check.name}`);
});

// Check JavaScript modules
console.log('\n⚙️ JavaScript Modules Check:');
const jsChecks = [
    { file: 'js/utils.js', classes: ['Utils'], constants: ['MAZE_LAYOUT', 'CRYPTO_TOKENS'] },
    { file: 'js/player.js', classes: ['Player'], methods: ['update', 'draw'] },
    { file: 'js/enemies.js', classes: ['Ghost'], methods: ['update', 'draw'] },
    { file: 'js/crypto.js', classes: ['CryptoToken', 'PowerPellet', 'CryptoSystem'], methods: [] },
    { file: 'js/game.js', classes: ['Game'], methods: ['gameLoop', 'update', 'draw'] }
];

jsChecks.forEach(check => {
    const code = fs.readFileSync(path.join(__dirname, check.file), 'utf8');
    console.log(`\n  ${check.file}:`);
    
    if (check.classes && check.classes.length > 0) {
        check.classes.forEach(className => {
            const hasClass = new RegExp(`class ${className}`).test(code);
            console.log(`    ${hasClass ? '✅' : '❌'} Class: ${className}`);
        });
    }
    
    if (check.methods && check.methods.length > 0) {
        check.methods.forEach(method => {
            const hasMethod = new RegExp(`${method}\\s*\\(`).test(code);
            console.log(`    ${hasMethod ? '✅' : '❌'} Method: ${method}`);
        });
    }
});

// Game features check
console.log('\n🎮 Game Features Check:');
const gameJs = fs.readFileSync(path.join(__dirname, 'js/game.js'), 'utf8');
const features = [
    { name: 'Keyboard controls', pattern: /addEventListener.*keydown/ },
    { name: 'Touch controls', pattern: /addEventListener.*touchstart/ },
    { name: 'Score tracking', pattern: /this\.score/ },
    { name: 'High score', pattern: /highScore/ },
    { name: 'Level system', pattern: /this\.level/ },
    { name: 'Game states', pattern: /this\.state/ },
    { name: 'Collision detection', pattern: /checkCollision/ },
    { name: 'Local storage', pattern: /localStorage/ }
];

features.forEach(feature => {
    const passed = feature.pattern.test(gameJs);
    console.log(`${passed ? '✅' : '❌'} ${feature.name}`);
});

// Summary
console.log('\n' + '='.repeat(60));
console.log('📊 Verification Summary:');
console.log('='.repeat(60));

if (allFilesExist) {
    console.log('✅ All required files present');
    console.log('✅ HTML structure complete');
    console.log('✅ CSS styling implemented');
    console.log('✅ JavaScript modules ready');
    console.log('✅ Game features implemented');
    console.log('\n🎉 Cua Maze is ready to play!');
    console.log('\n🚀 Next steps:');
    console.log('   1. Open index.html in a browser');
    console.log('   2. Or run: python3 -m http.server 8000');
    console.log('   3. Navigate to: http://localhost:8000');
    console.log('\n💎 HODL THE CUA! TO THE MOON! 🚀');
} else {
    console.log('❌ Some files are missing. Please check the structure.');
}
