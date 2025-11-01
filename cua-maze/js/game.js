// Cua Maze - Main Game Engine

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Set canvas size
        this.canvas.width = MAZE_WIDTH * TILE_SIZE;
        this.canvas.height = MAZE_HEIGHT * TILE_SIZE;
        
        // Game state
        this.state = 'menu'; // menu, playing, paused, gameover, levelcomplete
        this.score = 0;
        this.highScore = Utils.loadFromStorage('cuaMazeHighScore', 0);
        this.level = 1;
        this.lives = 3;
        
        // Game entities
        this.player = null;
        this.ghosts = [];
        this.cryptoSystem = null;
        
        // UI elements
        this.startBtn = document.getElementById('startBtn');
        this.restartBtn = document.getElementById('restartBtn');
        this.nextLevelBtn = document.getElementById('nextLevelBtn');
        this.shareBtn = document.getElementById('shareBtn');
        this.gameOverlay = document.getElementById('gameOverlay');
        this.gameOverOverlay = document.getElementById('gameOverOverlay');
        this.levelCompleteOverlay = document.getElementById('levelCompleteOverlay');
        
        // Animation
        this.animationId = null;
        this.lastTime = 0;
        
        // Input handling
        this.keys = {};
        this.touchStartX = 0;
        this.touchStartY = 0;
        
        this.init();
    }

    init() {
        // Initialize game entities
        this.player = new Player(14, 23);
        this.cryptoSystem = new CryptoSystem();
        this.initializeGhosts();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Update UI
        this.updateUI();
        
        // Show start screen
        this.showOverlay('menu');
    }

    initializeGhosts() {
        this.ghosts = [];
        const ghostPositions = [
            { x: 12, y: 14 },
            { x: 13, y: 14 },
            { x: 14, y: 14 },
            { x: 15, y: 14 }
        ];

        for (let i = 0; i < GHOST_TYPES.length; i++) {
            const pos = ghostPositions[i];
            this.ghosts.push(new Ghost(pos.x, pos.y, GHOST_TYPES[i]));
        }
    }

    setupEventListeners() {
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
            this.handleKeyPress(e.key);
            
            // Prevent arrow key scrolling
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
                e.preventDefault();
            }
        });

        document.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });

        // Touch controls for mobile
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            this.touchStartX = touch.clientX;
            this.touchStartY = touch.clientY;
        });

        this.canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            const touch = e.changedTouches[0];
            const deltaX = touch.clientX - this.touchStartX;
            const deltaY = touch.clientY - this.touchStartY;
            
            // Determine swipe direction
            if (Math.abs(deltaX) > Math.abs(deltaY)) {
                if (deltaX > 30) this.player.setDirection(DIRECTIONS.RIGHT);
                else if (deltaX < -30) this.player.setDirection(DIRECTIONS.LEFT);
            } else {
                if (deltaY > 30) this.player.setDirection(DIRECTIONS.DOWN);
                else if (deltaY < -30) this.player.setDirection(DIRECTIONS.UP);
            }
        });

        // Mobile D-pad buttons
        const dpadButtons = document.querySelectorAll('.dpad-btn');
        dpadButtons.forEach(btn => {
            btn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                const direction = btn.dataset.direction;
                this.handleDpadInput(direction);
            });
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const direction = btn.dataset.direction;
                this.handleDpadInput(direction);
            });
        });

        // Button clicks
        this.startBtn.addEventListener('click', () => this.startGame());
        this.restartBtn.addEventListener('click', () => this.restartGame());
        this.nextLevelBtn.addEventListener('click', () => this.nextLevel());
        this.shareBtn.addEventListener('click', () => this.shareScore());
    }

    handleKeyPress(key) {
        if (this.state !== 'playing') return;

        switch (key) {
            case 'ArrowUp':
            case 'w':
            case 'W':
                this.player.setDirection(DIRECTIONS.UP);
                break;
            case 'ArrowDown':
            case 's':
            case 'S':
                this.player.setDirection(DIRECTIONS.DOWN);
                break;
            case 'ArrowLeft':
            case 'a':
            case 'A':
                this.player.setDirection(DIRECTIONS.LEFT);
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                this.player.setDirection(DIRECTIONS.RIGHT);
                break;
        }
    }

    handleDpadInput(direction) {
        if (this.state !== 'playing') return;

        switch (direction) {
            case 'up':
                this.player.setDirection(DIRECTIONS.UP);
                break;
            case 'down':
                this.player.setDirection(DIRECTIONS.DOWN);
                break;
            case 'left':
                this.player.setDirection(DIRECTIONS.LEFT);
                break;
            case 'right':
                this.player.setDirection(DIRECTIONS.RIGHT);
                break;
        }
    }

    startGame() {
        this.state = 'playing';
        this.score = 0;
        this.level = 1;
        this.lives = 3;
        this.player.reset();
        this.cryptoSystem.reset();
        this.ghosts.forEach(ghost => ghost.reset());
        this.hideAllOverlays();
        this.updateUI();
        this.gameLoop();
    }

    restartGame() {
        this.startGame();
    }

    nextLevel() {
        this.level++;
        this.state = 'playing';
        this.player.respawn();
        this.cryptoSystem.reset();
        this.ghosts.forEach(ghost => {
            ghost.reset();
            ghost.baseSpeed += 0.2; // Increase difficulty
            ghost.speed = ghost.baseSpeed;
        });
        this.hideAllOverlays();
        this.updateUI();
        this.gameLoop();
    }

    gameLoop(currentTime = 0) {
        if (this.state !== 'playing') return;

        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;

        // Update game state
        this.update();

        // Draw everything
        this.draw();

        // Continue loop
        this.animationId = requestAnimationFrame((time) => this.gameLoop(time));
    }

    update() {
        // Update player
        this.player.update();

        // Update ghosts
        this.ghosts.forEach(ghost => ghost.update(this.player));

        // Update crypto system and check collisions
        const result = this.cryptoSystem.update(this.player);
        this.score += result.score;

        // Check ghost collisions
        this.checkGhostCollisions();

        // Check level complete
        if (this.cryptoSystem.allTokensCollected()) {
            this.levelComplete();
        }

        // Update UI
        this.updateUI();
    }

    checkGhostCollisions() {
        for (const ghost of this.ghosts) {
            if (Utils.checkCollision(this.player, ghost)) {
                if (this.player.isPowered() && ghost.isFrightened()) {
                    // Eat ghost
                    this.score += 200;
                    ghost.reset();
                } else if (!ghost.isFrightened()) {
                    // Player hit by ghost
                    this.lives--;
                    this.player.loseLife();
                    
                    if (this.lives <= 0) {
                        this.gameOver();
                    } else {
                        // Reset ghosts
                        this.ghosts.forEach(g => g.reset());
                    }
                    break;
                }
            }
        }
    }

    draw() {
        // Clear canvas
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw maze
        this.drawMaze();

        // Draw crypto tokens and power pellets
        this.cryptoSystem.draw(this.ctx);

        // Draw ghosts
        this.ghosts.forEach(ghost => ghost.draw(this.ctx));

        // Draw player
        this.player.draw(this.ctx);

        // Draw grid lines (optional, for debugging)
        // this.drawGrid();
    }

    drawMaze() {
        this.ctx.strokeStyle = '#1a1aff';
        this.ctx.lineWidth = 2;
        this.ctx.shadowBlur = 5;
        this.ctx.shadowColor = '#00f3ff';

        for (let y = 0; y < MAZE_HEIGHT; y++) {
            for (let x = 0; x < MAZE_WIDTH; x++) {
                if (MAZE_LAYOUT[y][x] === 1) {
                    const px = x * TILE_SIZE;
                    const py = y * TILE_SIZE;

                    // Draw wall with neon effect
                    this.ctx.fillStyle = '#0a0e27';
                    this.ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

                    // Draw borders
                    this.ctx.strokeStyle = '#00f3ff';
                    this.ctx.strokeRect(px, py, TILE_SIZE, TILE_SIZE);
                }
            }
        }

        this.ctx.shadowBlur = 0;
    }

    drawGrid() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.lineWidth = 1;

        for (let x = 0; x <= MAZE_WIDTH; x++) {
            this.ctx.beginPath();
            this.ctx.moveTo(x * TILE_SIZE, 0);
            this.ctx.lineTo(x * TILE_SIZE, this.canvas.height);
            this.ctx.stroke();
        }

        for (let y = 0; y <= MAZE_HEIGHT; y++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y * TILE_SIZE);
            this.ctx.lineTo(this.canvas.width, y * TILE_SIZE);
            this.ctx.stroke();
        }
    }

    levelComplete() {
        this.state = 'levelcomplete';
        cancelAnimationFrame(this.animationId);
        
        const bonus = 1000 * this.level;
        this.score += bonus;
        
        document.getElementById('bonusPoints').textContent = `+${Utils.formatScore(bonus)}`;
        this.showOverlay('levelcomplete');
        this.updateUI();
    }

    gameOver() {
        this.state = 'gameover';
        cancelAnimationFrame(this.animationId);
        
        // Update high score
        if (this.score > this.highScore) {
            this.highScore = this.score;
            Utils.saveToStorage('cuaMazeHighScore', this.highScore);
        }
        
        document.getElementById('finalScore').textContent = Utils.formatScore(this.score);
        document.getElementById('finalLevel').textContent = this.level;
        this.showOverlay('gameover');
        this.updateUI();
    }

    updateUI() {
        document.getElementById('score').textContent = Utils.formatScore(this.score);
        document.getElementById('highScore').textContent = Utils.formatScore(this.highScore);
        document.getElementById('level').textContent = this.level;
        
        // Update lives display
        const livesDisplay = '🦀'.repeat(Math.max(0, this.lives));
        document.getElementById('lives').textContent = livesDisplay || '💀';
    }

    showOverlay(type) {
        this.hideAllOverlays();
        
        switch (type) {
            case 'menu':
                this.gameOverlay.classList.remove('hidden');
                break;
            case 'gameover':
                this.gameOverOverlay.classList.remove('hidden');
                break;
            case 'levelcomplete':
                this.levelCompleteOverlay.classList.remove('hidden');
                break;
        }
    }

    hideAllOverlays() {
        this.gameOverlay.classList.add('hidden');
        this.gameOverOverlay.classList.add('hidden');
        this.levelCompleteOverlay.classList.add('hidden');
    }

    shareScore() {
        const shareText = Utils.generateShareText(this.score, this.level);
        
        if (navigator.share) {
            navigator.share({
                title: 'Cua Maze - My Score',
                text: shareText
            }).catch(err => console.log('Share failed:', err));
        } else {
            // Fallback: copy to clipboard
            navigator.clipboard.writeText(shareText).then(() => {
                alert('Score copied to clipboard! 🦀💎');
            }).catch(err => {
                console.log('Copy failed:', err);
                alert(shareText);
            });
        }
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const game = new Game();
    console.log('🦀 Cua Maze loaded! Ready to play! 💎');
});
