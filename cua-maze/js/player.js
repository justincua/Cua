// Cua Maze - Player (Crab) Character

class Player {
    constructor(x, y) {
        this.gridX = x;
        this.gridY = y;
        const pos = Utils.gridToPixel(x, y);
        this.x = pos.x;
        this.y = pos.y;
        this.direction = DIRECTIONS.RIGHT;
        this.nextDirection = DIRECTIONS.RIGHT;
        this.speed = 2;
        this.baseSpeed = 2;
        this.size = TILE_SIZE * 0.8;
        this.mouthAngle = 0;
        this.mouthSpeed = 0.15;
        this.mouthOpen = true;
        this.powerMode = false;
        this.powerModeTimer = 0;
        this.animationFrame = 0;
        this.lives = 3;
        this.respawnX = x;
        this.respawnY = y;
    }

    update() {
        // Update mouth animation
        if (this.mouthOpen) {
            this.mouthAngle += this.mouthSpeed;
            if (this.mouthAngle >= 0.7) {
                this.mouthOpen = false;
            }
        } else {
            this.mouthAngle -= this.mouthSpeed;
            if (this.mouthAngle <= 0) {
                this.mouthOpen = true;
            }
        }

        // Update power mode timer
        if (this.powerMode) {
            this.powerModeTimer--;
            if (this.powerModeTimer <= 0) {
                this.powerMode = false;
                this.speed = this.baseSpeed;
            }
        }

        // Try to change direction if requested
        const nextPos = {
            x: this.x + this.nextDirection.x * this.speed,
            y: this.y + this.nextDirection.y * this.speed
        };
        const nextGrid = Utils.pixelToGrid(nextPos.x, nextPos.y);
        
        if (Utils.isValidPosition(nextGrid.x, nextGrid.y)) {
            this.direction = this.nextDirection;
        }

        // Move in current direction
        const newX = this.x + this.direction.x * this.speed;
        const newY = this.y + this.direction.y * this.speed;
        const newGrid = Utils.pixelToGrid(newX, newY);

        // Check if new position is valid
        if (Utils.isValidPosition(newGrid.x, newGrid.y)) {
            this.x = newX;
            this.y = newY;
            this.gridX = newGrid.x;
            this.gridY = newGrid.y;
        }

        // Wrap around screen edges
        if (this.x < 0) {
            this.x = MAZE_WIDTH * TILE_SIZE;
        } else if (this.x > MAZE_WIDTH * TILE_SIZE) {
            this.x = 0;
        }

        this.animationFrame++;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        // Rotate based on direction
        let rotation = 0;
        if (this.direction === DIRECTIONS.UP) rotation = -Math.PI / 2;
        else if (this.direction === DIRECTIONS.DOWN) rotation = Math.PI / 2;
        else if (this.direction === DIRECTIONS.LEFT) rotation = Math.PI;
        ctx.rotate(rotation);

        // Draw crab body (simplified)
        if (this.powerMode) {
            // Diamond hands glow effect
            const glowIntensity = Math.sin(this.animationFrame * 0.2) * 0.5 + 0.5;
            ctx.shadowBlur = 20;
            ctx.shadowColor = `rgba(0, 243, 255, ${glowIntensity})`;
        }

        // Main body
        ctx.fillStyle = this.powerMode ? '#00f3ff' : '#ff6b35';
        ctx.beginPath();
        ctx.arc(0, 0, this.size / 2, this.mouthAngle, Math.PI * 2 - this.mouthAngle);
        ctx.lineTo(0, 0);
        ctx.fill();

        // Draw crab claws
        ctx.fillStyle = this.powerMode ? '#00d4ff' : '#ff4500';
        
        // Left claw
        ctx.beginPath();
        ctx.arc(-this.size / 3, -this.size / 3, this.size / 5, 0, Math.PI * 2);
        ctx.fill();
        
        // Right claw
        ctx.beginPath();
        ctx.arc(-this.size / 3, this.size / 3, this.size / 5, 0, Math.PI * 2);
        ctx.fill();

        // Draw eyes
        ctx.fillStyle = '#000';
        const eyeOffset = this.size / 6;
        const eyeSize = this.size / 10;
        
        ctx.beginPath();
        ctx.arc(eyeOffset, -eyeOffset, eyeSize, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(eyeOffset, eyeOffset, eyeSize, 0, Math.PI * 2);
        ctx.fill();

        // Draw crab emoji overlay for extra meme effect
        ctx.font = `${this.size * 0.6}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🦀', 0, 0);

        ctx.restore();

        // Draw power mode indicator
        if (this.powerMode) {
            ctx.save();
            ctx.font = '12px Courier New';
            ctx.fillStyle = '#00f3ff';
            ctx.textAlign = 'center';
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#00f3ff';
            ctx.fillText('💎 DIAMOND HANDS 💎', this.x, this.y - this.size);
            ctx.restore();
        }
    }

    setDirection(direction) {
        this.nextDirection = direction;
    }

    activatePowerMode() {
        this.powerMode = true;
        this.powerModeTimer = POWER_PELLET.duration / 16.67; // Convert ms to frames (60fps)
        this.speed = this.baseSpeed * 1.2; // Slight speed boost
    }

    loseLife() {
        this.lives--;
        this.respawn();
        return this.lives > 0;
    }

    respawn() {
        const pos = Utils.gridToPixel(this.respawnX, this.respawnY);
        this.x = pos.x;
        this.y = pos.y;
        this.gridX = this.respawnX;
        this.gridY = this.respawnY;
        this.direction = DIRECTIONS.RIGHT;
        this.nextDirection = DIRECTIONS.RIGHT;
        this.powerMode = false;
        this.powerModeTimer = 0;
        this.speed = this.baseSpeed;
    }

    reset() {
        this.lives = 3;
        this.respawn();
    }

    getPosition() {
        return { x: this.x, y: this.y, gridX: this.gridX, gridY: this.gridY };
    }

    isPowered() {
        return this.powerMode;
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Player;
}
