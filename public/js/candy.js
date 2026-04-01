const grid = document.getElementById('grid');
const scoreDisplay = document.getElementById('scoreEl');
const movesDisplay = document.getElementById('movesEl');

const width = 8;
let candies = [];
let score = 0;
let moves = 20;
let isAnimating = false;

const candyColors = ['🍬', '🍭', '🍫', '🍩', '🎂', '🍪'];

let selectedCandy = null;

function createBoard() {
    grid.innerHTML = '';
    candies = [];
    score = 0;
    moves = 20;
    updateScoreBoard();

    for (let r = 0; r < width; r++) {
        let row = [];
        for (let c = 0; c < width; c++) {
            const candy = document.createElement('div');
            candy.classList.add('candy');
            let randomColor = Math.floor(Math.random() * candyColors.length);
            candy.innerHTML = candyColors[randomColor];
            candy.dataset.row = r;
            candy.dataset.col = c;
            candy.dataset.color = randomColor;

            // Drop-in animation using transform
            candy.style.transform = `translateY(${-(width - r) * 60}px)`;
            candy.style.opacity = '0';

            setTimeout(() => {
                candy.style.transition = 'transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity 0.3s';
                candy.style.transform = 'translateY(0)';
                candy.style.opacity = '1';
            }, r * 50 + c * 20);

            grid.appendChild(candy);
            row.push(candy);

            candy.addEventListener('mousedown', clickCandy);
            candy.addEventListener('touchstart', function(e) {
                e.preventDefault();
                clickCandy(e);
            }, {passive: false});
        }
        candies.push(row);
    }

    // Check initial matches once board falls into place
    setTimeout(() => {
        resolveMatches();
    }, width * 50 + width * 20 + 500);
}

function updateScoreBoard() {
    if (scoreDisplay) scoreDisplay.innerText = score;
    if (movesDisplay) movesDisplay.innerText = moves;
}

function clickCandy(e) {
    if (isAnimating || moves <= 0) return;
    const candy = e.target.closest('.candy');
    if (!candy) return;

    if (!selectedCandy) {
        selectedCandy = candy;
        candy.classList.add('selected');
        SFX.hover();
    } else {
        const r1 = parseInt(selectedCandy.dataset.row);
        const c1 = parseInt(selectedCandy.dataset.col);
        const r2 = parseInt(candy.dataset.row);
        const c2 = parseInt(candy.dataset.col);
        selectedCandy.classList.remove('selected');

        // Are they adjacent?
        let isAdjacent = Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1;

        if (isAdjacent) {
            moves--;
            updateScoreBoard();
            SFX.click();
            swap(r1, c1, r2, c2).then(() => {
                if (!checkMatches()) {
                    // No match -> Swap back
                    setTimeout(() => {
                        swap(r1, c1, r2, c2);
                        selectedCandy = null;
                        if (moves <= 0) setTimeout(() => alert('Game Over! Your score: ' + score), 300);
                    }, 300);
                } else {
                    selectedCandy = null;
                    resolveMatches();
                }
            });
        } else {
            selectedCandy = candy;
            candy.classList.add('selected');
        }
    }
}

function swap(r1, c1, r2, c2) {
    return new Promise(resolve => {
        isAnimating = true;
        const candy1 = candies[r1][c1];
        const candy2 = candies[r2][c2];

        // Swap innerHTML (the emoji)
        const tempHTML = candy1.innerHTML;
        candy1.innerHTML = candy2.innerHTML;
        candy2.innerHTML = tempHTML;

        // Swap data-color
        const tempColor = candy1.dataset.color;
        candy1.dataset.color = candy2.dataset.color;
        candy2.dataset.color = tempColor;

        // Quick scale animation to show the swap
        candy1.style.transition = 'transform 0.25s ease';
        candy2.style.transition = 'transform 0.25s ease';
        candy1.style.transform = 'scale(1.15)';
        candy2.style.transform = 'scale(1.15)';

        setTimeout(() => {
            candy1.style.transform = '';
            candy2.style.transform = '';
            isAnimating = false;
            resolve();
        }, 280);
    });
}

function checkMatches() {
    let hasMatch = false;

    // Horizontals
    for (let r = 0; r < width; r++) {
        for (let c = 0; c < width - 2; c++) {
            let color = candies[r][c].innerHTML;
            if (color === '') continue;
            let matchLen = 1;
            while (c + matchLen < width && candies[r][c + matchLen].innerHTML === color) {
                matchLen++;
            }
            if (matchLen >= 3) hasMatch = true;
        }
    }

    // Verticals
    for (let c = 0; c < width; c++) {
        for (let r = 0; r < width - 2; r++) {
            let color = candies[r][c].innerHTML;
            if (color === '') continue;
            let matchLen = 1;
            while (r + matchLen < width && candies[r + matchLen][c].innerHTML === color) {
                matchLen++;
            }
            if (matchLen >= 3) hasMatch = true;
        }
    }

    return hasMatch;
}

function resolveMatches() {
    isAnimating = true;
    let matchedSet = new Set();

    // Find Horizontals
    for (let r = 0; r < width; r++) {
        for (let c = 0; c < width - 2; c++) {
            let color = candies[r][c].innerHTML;
            if (color === '') continue;
            let currentMatch = [[r, c]];
            let nc = c + 1;
            while (nc < width && candies[r][nc].innerHTML === color) {
                currentMatch.push([r, nc]);
                nc++;
            }
            if (currentMatch.length >= 3) {
                currentMatch.forEach(p => matchedSet.add(`${p[0]},${p[1]}`));
            }
        }
    }

    // Find Verticals
    for (let c = 0; c < width; c++) {
        for (let r = 0; r < width - 2; r++) {
            let color = candies[r][c].innerHTML;
            if (color === '') continue;
            let currentMatch = [[r, c]];
            let nr = r + 1;
            while (nr < width && candies[nr][c].innerHTML === color) {
                currentMatch.push([nr, c]);
                nr++;
            }
            if (currentMatch.length >= 3) {
                currentMatch.forEach(p => matchedSet.add(`${p[0]},${p[1]}`));
            }
        }
    }

    if (matchedSet.size === 0) {
        if (moves <= 0) {
            SFX.gameOver();
            setTimeout(() => alert('Game Over! Your score: ' + score), 200);
        }
        isAnimating = false;
        return;
    }

    // Pop matched candies
    matchedSet.forEach(pos => {
        let [r, c] = pos.split(',').map(Number);
        const candy = candies[r][c];
        candy.classList.add('pop');
        score += 10;

        // Call global updateScore if defined (for combo particles)
        if (typeof window.updateScore === 'function') {
            const rect = candy.getBoundingClientRect();
            try { window.updateScore(10, rect.left + rect.width/2, rect.top); } catch(e) {}
        }
    });

    updateScoreBoard();

    // Give CSS time to run pop effect
    setTimeout(() => {
        matchedSet.forEach(pos => {
            let [r, c] = pos.split(',').map(Number);
            const candy = candies[r][c];
            candy.innerHTML = '';
            candy.classList.remove('pop');
        });
        dropCandies();
    }, 250);
}

function dropCandies() {
    // Move existing candies down to fill gaps
    for (let c = 0; c < width; c++) {
        let emptyCount = 0;
        for (let r = width - 1; r >= 0; r--) {
            if (candies[r][c].innerHTML === '') {
                emptyCount++;
            } else if (emptyCount > 0) {
                let targetR = r + emptyCount;
                candies[targetR][c].innerHTML = candies[r][c].innerHTML;
                candies[r][c].innerHTML = '';

                // Brief scale animation
                candies[targetR][c].style.transition = 'transform 0.3s cubic-bezier(0.25,0.46,0.45,0.94)';
                candies[targetR][c].style.transform = 'scale(0.8)';
                setTimeout(((el) => () => { el.style.transform = ''; })(candies[targetR][c]), 50);
            }
        }
    }

    // Generate new candies at the top
    for (let c = 0; c < width; c++) {
        for (let r = 0; r < width; r++) {
            if (candies[r][c].innerHTML === '') {
                const rndIdx = Math.floor(Math.random() * candyColors.length);
                candies[r][c].innerHTML = candyColors[rndIdx];
                candies[r][c].dataset.color = rndIdx;

                // Brief drop-in animation
                candies[r][c].style.transition = 'none';
                candies[r][c].style.transform = 'scale(0) translateY(-20px)';
                candies[r][c].style.opacity = '0.3';

                setTimeout(((el) => () => {
                    el.style.transition = 'transform 0.35s cubic-bezier(0.175,0.885,0.32,1.275), opacity 0.2s';
                    el.style.transform = 'scale(1) translateY(0)';
                    el.style.opacity = '1';
                })(candies[r][c]), 30);
            }
        }
    }

    // Resolve potential cascade matches
    setTimeout(() => {
        resolveMatches();
    }, 400);
}

window.restartGame = function() {
    selectedCandy = null;
    isAnimating = false;
    createBoard();
};

document.addEventListener('DOMContentLoaded', () => {
    createBoard();
});
