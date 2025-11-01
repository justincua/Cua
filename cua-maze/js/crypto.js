// Cua Maze - Crypto Token and Power-up System

class CryptoToken {
    constructor(x, y, type) {
        this.gridX = x;
        this.gridY = y;
        const pos = Utils.gridToPixel(x, y);
        this.x = pos.x;
        this.y = pos.y;
        this.type = type;
        this.collected = false;
        this.animationFrame = 0;
        this.size = TILE_SIZE * 0.3;
    }

    draw(ctx) {
        if (this.collected) return;

        this.animationFrame++;
        const pulse = Math.sin(this.animationFrame * 0.1) * 0.2 + 1;

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.scale(pulse, pulse);

        // Draw glow
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.type.color;

        // Draw token
        ctx.fillStyle = this.type.color;
        ctx.font = `${this.size}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.type.symbol, 0, 0);

        ctx.restore();
    }

    checkCollision(player) {
        if (this.collected) return false;
        
        const dist = Utils.distance(this.x, this.y, player.x, player.y);
        if (dist < TILE_SIZE / 2) {
            this.collected = true;
            return true;
        }
        return false;
    }

    reset() {
        this.collected = false;
        this.animationFrame = 0;
    }
}

class PowerPellet {
    constructor(x, y) {
        this.gridX = x;
        this.gridY = y;
        const pos = Utils.gridToPixel(x, y);
        this.x = pos.x;
        this.y = pos.y;
        this.collected = false;
        this.animationFrame = 0;
        this.size = TILE_SIZE * 0.6;
    }

    draw(ctx) {
        if (this.collected) return;

        this.animationFrame++;
        const pulse = Math.sin(this.animationFrame * 0.15) * 0.3 + 1;
        const rotation = this.animationFrame * 0.05;

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(rotation);
        ctx.scale(pulse, pulse);

        // Draw intense glow
        ctx.shadowBlur = 20;
        ctx.shadowColor = POWER_PELLET.color;

        // Draw diamond
        ctx.fillStyle = POWER_PELLET.color;
        ctx.font = `${this.size}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(POWER_PELLET.symbol, 0, 0);

        // Draw sparkles
        for (let i = 0; i < 4; i++) {
            const angle = (this.animationFrame * 0.1) + (i * Math.PI / 2);
            const sparkleX = Math.cos(angle) * this.size * 0.8;
            const sparkleY = Math.sin(angle) * this.size * 0.8;
            
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(sparkleX, sparkleY, 2, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }

    checkCollision(player) {
        if (this.collected) return false;
        
        const dist = Utils.distance(this.x, this.y, player.x, player.y);
        if (dist < TILE_SIZE / 2) {
            this.collected = true;
            return true;
        }
        return false;
    }

    reset() {
        this.collected = false;
        this.animationFrame = 0;
    }
}

class CryptoSystem {
    constructor() {
        this.tokens = [];
        this.powerPellets = [];
        this.initializeTokens();
    }

    initializeTokens() {
        this.tokens = [];
        this.powerPellets = [];

        // Place tokens on all empty spaces
        for (let y = 0; y < MAZE_HEIGHT; y++) {
            for (let x = 0; x < MAZE_WIDTH; x++) {
                const tile = MAZE_LAYOUT[y][x];
                
                if (tile === 0) {
                    // Regular crypto token
                    const tokenType = Utils.randomElement(CRYPTO_TOKENS);
                    this.tokens.push(new CryptoToken(x, y, tokenType));
                } else if (tile === 2) {
                    // Power pellet (Diamond Hands)
                    this.powerPellets.push(new PowerPellet(x, y));
                }
            }
        }
    }

    update(player) {
        let score = 0;
        let powerUpCollected = false;

        // Check token collisions
        for (const token of this.tokens) {
            if (token.checkCollision(player)) {
                score += token.type.points;
            }
        }

        // Check power pellet collisions
        for (const pellet of this.powerPellets) {
            if (pellet.checkCollision(player)) {
                score += POWER_PELLET.points;
                powerUpCollected = true;
                player.activatePowerMode();
            }
        }

        return { score, powerUpCollected };
    }

    draw(ctx) {
        // Draw tokens
        for (const token of this.tokens) {
            token.draw(ctx);
        }

        // Draw power pellets
        for (const pellet of this.powerPellets) {
            pellet.draw(ctx);
        }
    }

    reset() {
        for (const token of this.tokens) {
            token.reset();
        }
        for (const pellet of this.powerPellets) {
            pellet.reset();
        }
    }

    allTokensCollected() {
        return this.tokens.every(token => token.collected) && 
               this.powerPellets.every(pellet => pellet.collected);
    }

    getRemainingTokens() {
        const tokensLeft = this.tokens.filter(t => !t.collected).length;
        const pelletsLeft = this.powerPellets.filter(p => !p.collected).length;
        return tokensLeft + pelletsLeft;
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CryptoToken, PowerPellet, CryptoSystem };
}
