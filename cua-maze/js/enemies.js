// Cua Maze - Meme Ghost Enemies

class Ghost {
    constructor(x, y, type) {
        this.gridX = x;
        this.gridY = y;
        const pos = Utils.gridToPixel(x, y);
        this.x = pos.x;
        this.y = pos.y;
        this.type = type;
        this.direction = Utils.randomElement([DIRECTIONS.UP, DIRECTIONS.DOWN, DIRECTIONS.LEFT, DIRECTIONS.RIGHT]);
        this.speed = 1.5;
        this.baseSpeed = 1.5;
        this.size = TILE_SIZE * 0.8;
        this.mode = 'chase'; // chase, scatter, frightened
        this.modeTimer = 0;
        this.animationFrame = 0;
        this.scatterTarget = this.getScatterTarget();
        this.homeX = x;
        this.homeY = y;
        this.inHouse = true;
        this.exitTimer = Math.random() * 120 + 60; // Random delay before exiting
    }

    getScatterTarget() {
        // Different corner targets for each ghost
        const corners = [
            { x: 2, y: 2 },
            { x: MAZE_WIDTH - 3, y: 2 },
            { x: 2, y: MAZE_HEIGHT - 3 },
            { x: MAZE_WIDTH - 3, y: MAZE_HEIGHT - 3 }
        ];
        return corners[GHOST_TYPES.indexOf(this.type)];
    }

    update(player) {
        this.animationFrame++;

        // Handle ghost house exit
        if (this.inHouse) {
            this.exitTimer--;
            if (this.exitTimer <= 0) {
                this.inHouse = false;
                this.gridY = 11; // Exit position
                const pos = Utils.gridToPixel(this.gridX, this.gridY);
                this.x = pos.x;
                this.y = pos.y;
            } else {
                // Bob up and down in house
                this.y = Utils.gridToPixel(this.gridX, this.homeY).y + Math.sin(this.animationFrame * 0.1) * 5;
                return;
            }
        }

        // Update mode
        if (player.isPowered() && this.mode !== 'frightened') {
            this.mode = 'frightened';
            this.speed = this.baseSpeed * 0.5;
            this.reverseDirection();
        } else if (!player.isPowered() && this.mode === 'frightened') {
            this.mode = 'chase';
            this.speed = this.baseSpeed;
        }

        // Get target based on mode
        let target;
        if (this.mode === 'frightened') {
            // Random movement when frightened
            target = this.getRandomTarget();
        } else if (this.mode === 'scatter') {
            target = this.scatterTarget;
        } else {
            // Chase mode - target player with personality
            target = this.getChaseTarget(player);
        }

        // Move towards target
        this.moveTowardsTarget(target);

        // Wrap around screen edges
        if (this.x < 0) {
            this.x = MAZE_WIDTH * TILE_SIZE;
        } else if (this.x > MAZE_WIDTH * TILE_SIZE) {
            this.x = 0;
        }
    }

    getChaseTarget(player) {
        const playerPos = player.getPosition();
        
        // Different chase behaviors for each ghost type
        switch (this.type.name) {
            case 'Pepe': // Direct chase
                return { x: playerPos.gridX, y: playerPos.gridY };
            
            case 'Wojak': // Target ahead of player
                return {
                    x: playerPos.gridX + player.direction.x * 4,
                    y: playerPos.gridY + player.direction.y * 4
                };
            
            case 'Chad': // Aggressive - cut off player
                const dx = playerPos.gridX - this.gridX;
                const dy = playerPos.gridY - this.gridY;
                return {
                    x: playerPos.gridX + Math.sign(dx) * 2,
                    y: playerPos.gridY + Math.sign(dy) * 2
                };
            
            case 'Doge': // Random/unpredictable
                if (Math.random() < 0.3) {
                    return this.getRandomTarget();
                }
                return { x: playerPos.gridX, y: playerPos.gridY };
            
            default:
                return { x: playerPos.gridX, y: playerPos.gridY };
        }
    }

    getRandomTarget() {
        return {
            x: Math.floor(Math.random() * MAZE_WIDTH),
            y: Math.floor(Math.random() * MAZE_HEIGHT)
        };
    }

    moveTowardsTarget(target) {
        const currentGrid = Utils.pixelToGrid(this.x, this.y);
        
        // Check if we're at a grid intersection
        const atIntersection = Math.abs(this.x - Utils.gridToPixel(currentGrid.x, currentGrid.y).x) < 2 &&
                              Math.abs(this.y - Utils.gridToPixel(currentGrid.x, currentGrid.y).y) < 2;

        if (atIntersection) {
            // Choose best direction at intersection
            const possibleDirections = this.getPossibleDirections(currentGrid);
            if (possibleDirections.length > 0) {
                this.direction = this.chooseBestDirection(possibleDirections, target);
            }
        }

        // Move in current direction
        const newX = this.x + this.direction.x * this.speed;
        const newY = this.y + this.direction.y * this.speed;
        const newGrid = Utils.pixelToGrid(newX, newY);

        if (Utils.isValidPosition(newGrid.x, newGrid.y)) {
            this.x = newX;
            this.y = newY;
            this.gridX = newGrid.x;
            this.gridY = newGrid.y;
        }
    }

    getPossibleDirections(currentGrid) {
        const directions = [];
        const allDirections = [DIRECTIONS.UP, DIRECTIONS.DOWN, DIRECTIONS.LEFT, DIRECTIONS.RIGHT];
        
        for (const dir of allDirections) {
            // Don't reverse direction
            if (dir.x === -this.direction.x && dir.y === -this.direction.y) {
                continue;
            }
            
            const nextX = currentGrid.x + dir.x;
            const nextY = currentGrid.y + dir.y;
            
            if (Utils.isValidPosition(nextX, nextY)) {
                directions.push(dir);
            }
        }
        
        return directions;
    }

    chooseBestDirection(directions, target) {
        let bestDir = directions[0];
        let bestDist = Infinity;

        for (const dir of directions) {
            const nextX = this.gridX + dir.x;
            const nextY = this.gridY + dir.y;
            const dist = Utils.distance(nextX, nextY, target.x, target.y);
            
            if (dist < bestDist) {
                bestDist = dist;
                bestDir = dir;
            }
        }

        return bestDir;
    }

    reverseDirection() {
        this.direction = {
            x: -this.direction.x,
            y: -this.direction.y,
            name: this.direction.name
        };
    }

    draw(ctx) {
        ctx.save();

        if (this.mode === 'frightened') {
            // Frightened mode - blue and scared
            const flash = Math.floor(this.animationFrame / 10) % 2 === 0;
            ctx.fillStyle = flash ? '#0000ff' : '#ffffff';
            
            // Draw scared ghost body
            ctx.beginPath();
            ctx.arc(this.x, this.y - this.size / 4, this.size / 2, Math.PI, 0);
            ctx.lineTo(this.x + this.size / 2, this.y + this.size / 4);
            ctx.lineTo(this.x + this.size / 3, this.y);
            ctx.lineTo(this.x + this.size / 6, this.y + this.size / 4);
            ctx.lineTo(this.x, this.y);
            ctx.lineTo(this.x - this.size / 6, this.y + this.size / 4);
            ctx.lineTo(this.x - this.size / 3, this.y);
            ctx.lineTo(this.x - this.size / 2, this.y + this.size / 4);
            ctx.closePath();
            ctx.fill();

            // Scared eyes
            ctx.fillStyle = '#ff0000';
            ctx.beginPath();
            ctx.arc(this.x - this.size / 6, this.y - this.size / 6, this.size / 12, 0, Math.PI * 2);
            ctx.arc(this.x + this.size / 6, this.y - this.size / 6, this.size / 12, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // Normal mode - colored ghost
            ctx.fillStyle = this.type.color;
            
            // Draw ghost body
            ctx.beginPath();
            ctx.arc(this.x, this.y - this.size / 4, this.size / 2, Math.PI, 0);
            ctx.lineTo(this.x + this.size / 2, this.y + this.size / 4);
            ctx.lineTo(this.x + this.size / 3, this.y);
            ctx.lineTo(this.x + this.size / 6, this.y + this.size / 4);
            ctx.lineTo(this.x, this.y);
            ctx.lineTo(this.x - this.size / 6, this.y + this.size / 4);
            ctx.lineTo(this.x - this.size / 3, this.y);
            ctx.lineTo(this.x - this.size / 2, this.y + this.size / 4);
            ctx.closePath();
            ctx.fill();

            // Draw eyes
            ctx.fillStyle = '#fff';
            const eyeOffset = this.size / 6;
            const eyeSize = this.size / 6;
            
            ctx.beginPath();
            ctx.arc(this.x - eyeOffset, this.y - this.size / 6, eyeSize, 0, Math.PI * 2);
            ctx.arc(this.x + eyeOffset, this.y - this.size / 6, eyeSize, 0, Math.PI * 2);
            ctx.fill();

            // Draw pupils
            ctx.fillStyle = '#000';
            const pupilSize = eyeSize / 2;
            ctx.beginPath();
            ctx.arc(this.x - eyeOffset, this.y - this.size / 6, pupilSize, 0, Math.PI * 2);
            ctx.arc(this.x + eyeOffset, this.y - this.size / 6, pupilSize, 0, Math.PI * 2);
            ctx.fill();

            // Draw meme emoji
            ctx.font = `${this.size * 0.5}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(this.type.emoji, this.x, this.y);
        }

        ctx.restore();
    }

    reset() {
        const pos = Utils.gridToPixel(this.homeX, this.homeY);
        this.x = pos.x;
        this.y = pos.y;
        this.gridX = this.homeX;
        this.gridY = this.homeY;
        this.mode = 'chase';
        this.speed = this.baseSpeed;
        this.inHouse = true;
        this.exitTimer = Math.random() * 120 + 60;
    }

    getPosition() {
        return { x: this.x, y: this.y, gridX: this.gridX, gridY: this.gridY };
    }

    isFrightened() {
        return this.mode === 'frightened';
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Ghost;
}
