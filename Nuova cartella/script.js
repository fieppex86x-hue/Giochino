class TripleTriadAdvanced {
    constructor() {
        this.board = Array(3).fill().map(() => Array(3).fill(null));
        this.currentPlayer = 1;
        this.player1Hand = [];
        this.player2Hand = [];
        this.selectedCardIndex = null;
        this.gameOver = false;
        this.flippedCards = new Set();
        this.difficulty = 'normal';
        
        this.elementAdvantage = {
            '🔥': { '🌿': 1, '💧': -1 },
            '💧': { '🔥': 1, '⚡': -1 },
            '⚡': { '💧': 1, '🌍': -1 },
            '🌍': { '⚡': 1, '🌿': -1 },
            '🌿': { '🌍': 1, '🔥': -1 },
            '✨': { '🌑': 1, '🔥': 0.5 },
            '🌑': { '✨': 1, '💧': 0.5 }
        };
        
        this.initCards();
        this.initRules();
        this.render();
        this.attachEventListeners();
        this.addLog("🎮 Partita iniziata! Buon divertimento!");
    }

    initRules() {
        this.rules = {
            same: true,
            plus: true,
            elemental: true,
            combo: true
        };
        
        const ruleSame = document.getElementById('rule-same');
        const rulePlus = document.getElementById('rule-plus');
        const ruleElemental = document.getElementById('rule-elemental');
        const ruleCombo = document.getElementById('rule-combo');
        
        if (ruleSame) ruleSame.addEventListener('change', (e) => this.rules.same = e.target.checked);
        if (rulePlus) rulePlus.addEventListener('change', (e) => this.rules.plus = e.target.checked);
        if (ruleElemental) ruleElemental.addEventListener('change', (e) => this.rules.elemental = e.target.checked);
        if (ruleCombo) ruleCombo.addEventListener('change', (e) => this.rules.combo = e.target.checked);
        
        const applyBtn = document.getElementById('apply-rules');
        if (applyBtn) applyBtn.addEventListener('click', () => {
            this.addLog("⚙️ Regole aggiornate!");
            this.render();
        });
        
        const difficultyBtn = document.getElementById('ai-difficulty');
        if (difficultyBtn) {
            difficultyBtn.addEventListener('click', () => {
                const difficulties = ['easy', 'normal', 'hard'];
                const currentIndex = difficulties.indexOf(this.difficulty);
                this.difficulty = difficulties[(currentIndex + 1) % difficulties.length];
                difficultyBtn.textContent = `🤖 AI: ${this.getDifficultyName()}`;
                this.addLog(`🤖 Difficoltà AI cambiata in ${this.getDifficultyName()}`);
            });
        }
    }
    
    getDifficultyName() {
        const names = { easy: 'Facile', normal: 'Normale', hard: 'Difficile' };
        return names[this.difficulty];
    }

    initCards() {
        this.player1Hand = [
            { name: "Ifrit", top: 8, right: 7, bottom: 6, left: 9, element: "🔥", owner: 1 },
            { name: "Shiva", top: 7, right: 8, bottom: 5, left: 6, element: "💧", owner: 1 },
            { name: "Ramuh", top: 6, right: 9, bottom: 7, left: 5, element: "⚡", owner: 1 },
            { name: "Titan", top: 9, right: 4, bottom: 8, left: 7, element: "🌍", owner: 1 },
            { name: "Carbuncle", top: 5, right: 6, bottom: 9, left: 8, element: "✨", owner: 1 }
        ];
        
        this.player2Hand = [
            { name: "Brothers", top: 7, right: 5, bottom: 8, left: 6, element: "🌍", owner: 2 },
            { name: "Pandemona", top: 8, right: 9, bottom: 4, left: 7, element: "⚡", owner: 2 },
            { name: "Cerberus", top: 6, right: 7, bottom: 9, left: 5, element: "🌑", owner: 2 },
            { name: "Alexander", top: 9, right: 6, bottom: 7, left: 8, element: "✨", owner: 2 },
            { name: "Doomtrain", top: 10, right: 3, bottom: 9, left: 8, element: "🌑", owner: 2 }
        ];
    }

    getElementBonus(attackerElement, defenderElement) {
        if (!this.rules.elemental) return 0;
        const advantage = this.elementAdvantage[attackerElement];
        if (advantage && advantage[defenderElement]) {
            return advantage[defenderElement];
        }
        return 0;
    }

    getCardValue(card, side, opponentCard = null, attackDirection = null) {
        let baseValue = card[side];
        if (opponentCard && attackDirection && this.rules.elemental) {
            const bonus = this.getElementBonus(card.element, opponentCard.element);
            baseValue += bonus;
        }
        return baseValue;
    }

    checkSameRule(row, col, placedCard) {
        if (!this.rules.same) return false;
        
        const adjacentCards = [];
        const directions = [
            { dr: -1, dc: 0, side: 'top', opponentSide: 'bottom' },
            { dr: 0, dc: 1, side: 'right', opponentSide: 'left' },
            { dr: 1, dc: 0, side: 'bottom', opponentSide: 'top' },
            { dr: 0, dc: -1, side: 'left', opponentSide: 'right' }
        ];
        
        for (const dir of directions) {
            const newRow = row + dir.dr;
            const newCol = col + dir.dc;
            
            if (newRow >= 0 && newRow < 3 && newCol >= 0 && newCol < 3) {
                const adjacentCard = this.board[newRow][newCol];
                if (adjacentCard && adjacentCard.owner !== this.currentPlayer) {
                    const placedValue = this.getCardValue(placedCard, dir.side, adjacentCard, dir.side);
                    const opponentValue = this.getCardValue(adjacentCard, dir.opponentSide, placedCard, dir.opponentSide);
                    
                    adjacentCards.push({
                        card: adjacentCard,
                        row: newRow,
                        col: newCol,
                        valueDiff: placedValue - opponentValue
                    });
                }
            }
        }
        
        if (adjacentCards.length >= 2) {
            const valueDiffs = adjacentCards.map(ac => ac.valueDiff);
            const firstDiff = valueDiffs[0];
            if (valueDiffs.every(diff => diff === firstDiff) && firstDiff > 0) {
                this.addLog(`✨ Regola SAME attivata! Valore ${firstDiff} su ${adjacentCards.length} lati`);
                return adjacentCards;
            }
        }
        return false;
    }

    checkPlusRule(row, col, placedCard) {
        if (!this.rules.plus) return false;
        
        const adjacentCards = [];
        const sums = [];
        const directions = [
            { dr: -1, dc: 0, side: 'top', opponentSide: 'bottom' },
            { dr: 0, dc: 1, side: 'right', opponentSide: 'left' },
            { dr: 1, dc: 0, side: 'bottom', opponentSide: 'top' },
            { dr: 0, dc: -1, side: 'left', opponentSide: 'right' }
        ];
        
        for (const dir of directions) {
            const newRow = row + dir.dr;
            const newCol = col + dir.dc;
            
            if (newRow >= 0 && newRow < 3 && newCol >= 0 && newCol < 3) {
                const adjacentCard = this.board[newRow][newCol];
                if (adjacentCard && adjacentCard.owner !== this.currentPlayer) {
                    const placedValue = this.getCardValue(placedCard, dir.side, adjacentCard, dir.side);
                    const opponentValue = this.getCardValue(adjacentCard, dir.opponentSide, placedCard, dir.opponentSide);
                    const sum = placedValue + opponentValue;
                    
                    sums.push(sum);
                    adjacentCards.push({
                        card: adjacentCard,
                        row: newRow,
                        col: newCol,
                        sum: sum
                    });
                }
            }
        }
        
        if (adjacentCards.length >= 2) {
            const sumCounts = {};
            sums.forEach(sum => { sumCounts[sum] = (sumCounts[sum] || 0) + 1; });
            
            for (const [sum, count] of Object.entries(sumCounts)) {
                if (count >= 2) {
                    const validCards = adjacentCards.filter(ac => ac.sum === parseInt(sum));
                    this.addLog(`➕ Regola PLUS attivata! Somma ${sum} su ${validCards.length} lati`);
                    return validCards;
                }
            }
        }
        return false;
    }

    handleCaptures(row, col, isCombo = false) {
        const placedCard = this.board[row][col];
        const cardsToFlip = [];
        const directions = [
            { dr: -1, dc: 0, side: 'top', opponentSide: 'bottom' },
            { dr: 0, dc: 1, side: 'right', opponentSide: 'left' },
            { dr: 1, dc: 0, side: 'bottom', opponentSide: 'top' },
            { dr: 0, dc: -1, side: 'left', opponentSide: 'right' }
        ];
        
        for (const dir of directions) {
            const newRow = row + dir.dr;
            const newCol = col + dir.dc;
            
            if (newRow >= 0 && newRow < 3 && newCol >= 0 && newCol < 3) {
                const adjacentCard = this.board[newRow][newCol];
                if (adjacentCard && adjacentCard.owner !== this.currentPlayer) {
                    const placedValue = this.getCardValue(placedCard, dir.side, adjacentCard, dir.side);
                    const opponentValue = this.getCardValue(adjacentCard, dir.opponentSide, placedCard, dir.opponentSide);
                    
                    if (placedValue > opponentValue) {
                        cardsToFlip.push({ row: newRow, col: newCol });
                    }
                }
            }
        }
        
        const sameCards = this.checkSameRule(row, col, placedCard);
        const plusCards = this.checkPlusRule(row, col, placedCard);
        
        if (sameCards) sameCards.forEach(card => cardsToFlip.push({ row: card.row, col: card.col }));
        if (plusCards) plusCards.forEach(card => cardsToFlip.push({ row: card.row, col: card.col }));
        
        let flippedCount = 0;
        for (const card of cardsToFlip) {
            const cardKey = `${card.row},${card.col}`;
            if (!this.flippedCards.has(cardKey) && this.board[card.row][card.col].owner !== this.currentPlayer) {
                this.board[card.row][card.col].owner = this.currentPlayer;
                this.flippedCards.add(cardKey);
                flippedCount++;
                this.addFlipAnimation(card.row, card.col);
            }
        }
        
        if (flippedCount > 0) {
            this.addLog(`⚔️ ${flippedCount} carta(e) catturata(e)!`);
            if (this.rules.combo && !isCombo) {
                for (const card of cardsToFlip) {
                    this.handleCombo(card.row, card.col);
                }
            }
        }
        return flippedCount;
    }

    handleCombo(row, col) {
        const cardOwner = this.board[row][col].owner;
        if (cardOwner === this.currentPlayer) {
            const additionalFlips = this.handleCaptures(row, col, true);
            if (additionalFlips > 0) {
                this.addLog(`🌀 COMBO! Cattura a catena!`);
            }
        }
    }

    placeCard(row, col, cardIndex) {
        if (this.gameOver) return false;
        
        const currentHand = this.currentPlayer === 1 ? this.player1Hand : this.player2Hand;
        const card = currentHand[cardIndex];
        
        if (!card || this.board[row][col] !== null) return false;
        
        this.board[row][col] = { ...card, owner: this.currentPlayer };
        currentHand.splice(cardIndex, 1);
        
        this.addLog(`📌 Giocatore ${this.currentPlayer} posiziona ${card.name} su (${row+1},${col+1})`);
        
        this.flippedCards.clear();
        this.handleCaptures(row, col);
        
        this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;
        this.selectedCardIndex = null;
        
        this.checkGameOver();
        this.render();
        
        if (this.currentPlayer === 2 && !this.gameOver) {
            setTimeout(() => this.aiMove(), 500);
        }
        return true;
    }

    aiMove() {
        if (this.currentPlayer !== 2 || this.gameOver) return;
        
        const emptyCells = [];
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                if (this.board[i][j] === null) emptyCells.push({ row: i, col: j });
            }
        }
        
        if (emptyCells.length === 0 || this.player2Hand.length === 0) return;
        
        let bestMove = null;
        let bestScore = -Infinity;
        
        for (let cardIndex = 0; cardIndex < this.player2Hand.length; cardIndex++) {
            for (const cell of emptyCells) {
                const score = this.evaluateMove(cell.row, cell.col, cardIndex);
                if (score > bestScore) {
                    bestScore = score;
                    bestMove = { row: cell.row, col: cell.col, cardIndex };
                }
            }
        }
        
        if (bestMove) {
            this.placeCard(bestMove.row, bestMove.col, bestMove.cardIndex);
        }
    }

    evaluateMove(row, col, cardIndex) {
        const card = this.player2Hand[cardIndex];
        let score = 0;
        const directions = [
            { dr: -1, dc: 0, side: 'top', opponentSide: 'bottom' },
            { dr: 0, dc: 1, side: 'right', opponentSide: 'left' },
            { dr: 1, dc: 0, side: 'bottom', opponentSide: 'top' },
            { dr: 0, dc: -1, side: 'left', opponentSide: 'right' }
        ];
        
        for (const dir of directions) {
            const newRow = row + dir.dr;
            const newCol = col + dir.dc;
            
            if (newRow >= 0 && newRow < 3 && newCol >= 0 && newCol < 3) {
                const adjacentCard = this.board[newRow][newCol];
                if (adjacentCard && adjacentCard.owner !== 2) {
                    const cardValue = this.getCardValue(card, dir.side, adjacentCard, dir.side);
                    const opponentValue = this.getCardValue(adjacentCard, dir.opponentSide, card, dir.opponentSide);
                    
                    if (cardValue > opponentValue) {
                        score += 10;
                        if (this.difficulty === 'hard') score += 5;
                        else if (this.difficulty === 'easy') score -= 5;
                    }
                }
            }
        }
        
        if (this.difficulty === 'hard') {
            if (row === 1 && col === 1) score += 20;
            else if ((row === 0 || row === 2) && (col === 0 || col === 2)) score -= 10;
        }
        return score;
    }

    checkGameOver() {
        const isBoardFull = this.board.every(row => row.every(cell => cell !== null));
        const noCardsLeft = this.player1Hand.length === 0 && this.player2Hand.length === 0;
        
        if (isBoardFull || noCardsLeft) {
            this.gameOver = true;
            this.showWinner();
        }
    }

    showWinner() {
        let player1Cards = 0, player2Cards = 0;
        
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                if (this.board[i][j]) {
                    if (this.board[i][j].owner === 1) player1Cards++;
                    else player2Cards++;
                }
            }
        }
        
        player1Cards += this.player1Hand.length;
        player2Cards += this.player2Hand.length;
        
        let message, emoji;
        if (player1Cards > player2Cards) {
            message = `Giocatore 1 VINCE! (${player1Cards} - ${player2Cards})`;
            emoji = "🏆";
        } else if (player2Cards > player1Cards) {
            message = `Giocatore 2 (AI) VINCE! (${player2Cards} - ${player1Cards})`;
            emoji = "💀";
        } else {
            message = `PAREGGIO PERFETTO! (${player1Cards} - ${player2Cards})`;
            emoji = "🤝";
        }
        
        this.addLog(`${emoji} ${message}`);
        setTimeout(() => alert(`${emoji}\n\n${message}`), 100);
    }

    resetGame() {
        this.board = Array(3).fill().map(() => Array(3).fill(null));
        this.currentPlayer = 1;
        this.selectedCardIndex = null;
        this.gameOver = false;
        this.flippedCards.clear();
        this.initCards();
        this.addLog("🔄 Partita resettata! Buona fortuna!");
        this.render();
    }

    addLog(message) {
        const logContent = document.getElementById('log-content');
        if (logContent) {
            const logEntry = document.createElement('div');
            logEntry.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
            logContent.appendChild(logEntry);
            logContent.scrollTop = logContent.scrollHeight;
            while (logContent.children.length > 20) {
                logContent.removeChild(logContent.firstChild);
            }
        }
    }

    addFlipAnimation(row, col) {
        const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        if (cell) {
            cell.classList.add('flip-animation');
            cell.classList.add('capture-animation');
            setTimeout(() => {
                cell.classList.remove('flip-animation');
                cell.classList.remove('capture-animation');
            }, 400);
        }
    }

    render() {
        this.renderBoard();
        this.renderHands();
        this.updateUI();
    }

    renderBoard() {
        const boardElement = document.getElementById('game-board');
        if (!boardElement) return;
        boardElement.innerHTML = '';
        
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                const cell = document.createElement('div');
                cell.className = 'board-cell';
                if (this.board[i][j]) cell.classList.add('occupied');
                cell.setAttribute('data-row', i);
                cell.setAttribute('data-col', j);
                
                if (this.board[i][j]) {
                    const card = this.board[i][j];
                    const cardClass = card.owner === 1 ? 'card-player1' : 'card-player2';
                    cell.innerHTML = `
                        <div class="card-on-board ${cardClass}">
                            <div class="card-element">${card.element}</div>
                            <div class="card-values">
                                <span>${card.left}</span>
                                <span>${card.right}</span>
                            </div>
                            <div class="top-value">${card.top}</div>
                            <div class="card-name">${card.name}</div>
                            <div class="bottom-value">${card.bottom}</div>
                        </div>
                    `;
                } else {
                    cell.innerHTML = '<div style="text-align: center; padding-top: 40%;">⬜</div>';
                }
                boardElement.appendChild(cell);
            }
        }
    }

    renderHands() {
        const player1HandElement = document.getElementById('player1-hand');
        const player2HandElement = document.getElementById('player2-hand');
        
        if (player1HandElement) {
            player1HandElement.innerHTML = '';
            this.player1Hand.forEach((card, index) => {
                const cardElement = this.createCardElement(card, index, 1);
                player1HandElement.appendChild(cardElement);
            });
        }
        
        if (player2HandElement) {
            if (this.currentPlayer === 2 && !this.gameOver) {
                player2HandElement.innerHTML = '<div style="padding: 20px; text-align: center;">🤖 L\'avversario sta pensando...</div>';
            } else {
                player2HandElement.innerHTML = '';
                this.player2Hand.forEach((card, index) => {
                    const cardElement = this.createCardElement(card, index, 2, true);
                    player2HandElement.appendChild(cardElement);
                });
            }
        }
    }

    createCardElement(card, index, player, isHidden = false) {
        const div = document.createElement('div');
        div.className = 'card-in-hand';
        
        if (isHidden) {
            div.innerHTML = `<div style="height: 100%; display: flex; align-items: center; justify-content: center;">🃟</div>`;
        } else {
            div.innerHTML = `
                <div class="card-element-hand">${card.element}</div>
                <div class="card-preview-values">
                    <span>${card.left}</span>
                    <span>${card.right}</span>
                </div>
                <div class="preview-top">${card.top}</div>
                <div style="text-align: center; font-size: 0.7em; margin: 5px 0;">${card.name}</div>
                <div class="preview-bottom">${card.bottom}</div>
            `;
        }
        
        if (player === this.currentPlayer && !this.gameOver && !isHidden) {
            div.style.cursor = 'pointer';
            div.onclick = () => this.selectCard(index);
            if (this.selectedCardIndex === index) div.classList.add('selected');
        } else {
            div.classList.add('disabled');
        }
        return div;
    }

    selectCard(index) {
        if (this.gameOver) return;
        if (this.selectedCardIndex === index) {
            this.selectedCardIndex = null;
        } else {
            this.selectedCardIndex = index;
        }
        this.render();
    }

    updateUI() {
        const turnIndicator = document.getElementById('turn-indicator');
        const player1Score = document.getElementById('player1-score');
        const player2Score = document.getElementById('player2-score');
        
        if (turnIndicator) {
            if (!this.gameOver) {
                turnIndicator.textContent = `🎯 Turno del Giocatore ${this.currentPlayer}`;
                turnIndicator.style.background = this.currentPlayer === 1 ? 'rgba(102, 126, 234, 0.8)' : 'rgba(245, 87, 108, 0.8)';
            } else {
                turnIndicator.textContent = '⛔ PARTITA TERMINATA! ⛔';
                turnIndicator.style.background = '#95a5a6';
            }
        }
        
        let player1Total = this.player1Hand.length;
        let player2Total = this.player2Hand.length;
        
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                if (this.board[i][j]) {
                    if (this.board[i][j].owner === 1) player1Total++;
                    else player2Total++;
                }
            }
        }
        
        if (player1Score) player1Score.textContent = `Carte: ${player1Total}`;
        if (player2Score) player2Score.textContent = `Carte: ${player2Total}`;
    }

    attachEventListeners() {
        const boardElement = document.getElementById('game-board');
        if (boardElement) {
            boardElement.addEventListener('click', (e) => {
                let target = e.target;
                while (target && !target.classList?.contains('board-cell')) {
                    target = target.parentElement;
                }
                
                if (target && target.classList?.contains('board-cell')) {
                    const row = parseInt(target.getAttribute('data-row'));
                    const col = parseInt(target.getAttribute('data-col'));
                    
                    if (this.selectedCardIndex !== null && this.board[row][col] === null) {
                        this.placeCard(row, col, this.selectedCardIndex);
                    }
                }
            });
        }
        
        const resetBtn = document.getElementById('reset-btn');
        if (resetBtn) resetBtn.addEventListener('click', () => this.resetGame());
    }
}

// Avvia il gioco quando la pagina è caricata
window.addEventListener('DOMContentLoaded', () => {
    new TripleTriadAdvanced();
});