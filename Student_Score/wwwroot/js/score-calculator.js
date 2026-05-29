(function () {
    const RATING_WEIGHT = 0.6;
    const SESSION_WEIGHT = 0.4;
    const TARGETS = [
        { id: 'target-70', value: 70 },
        { id: 'target-90', value: 90 }
    ];

    const ratingInput = document.getElementById('rating');
    const sessionInput = document.getElementById('session');
    const finalGradeEl = document.getElementById('final-grade');
    const finalGradeCard = document.getElementById('final-grade-card');
    const stipendBadge = document.getElementById('stipend-badge');

    function parseScore(input) {
        if (!input || input.value.trim() === '') return null;
        const n = Number(input.value.replace(',', '.'));
        if (Number.isNaN(n)) return null;
        return Math.min(100, Math.max(0, n));
    }

    function finalGrade(rating, session) {
        return rating * RATING_WEIGHT + session * SESSION_WEIGHT;
    }

    function requiredSession(rating, target) {
        return (target - rating * RATING_WEIGHT) / SESSION_WEIGHT;
    }

    function formatScore(value, decimals) {
        return value.toFixed(decimals).replace('.', ',');
    }

    function renderTargetRow(target, rating) {
        const row = document.getElementById(target.id);
        const valueEl = row.querySelector('[data-value]');

        if (rating === null) {
            valueEl.textContent = '—';
            row.classList.remove('target-ok', 'target-warn', 'target-impossible');
            return;
        }

        const needed = requiredSession(rating, target.value);

        if (needed <= 0) {
            valueEl.textContent = '0';
            row.classList.add('target-ok');
            row.classList.remove('target-warn', 'target-impossible');
        } else if (needed > 100) {
            valueEl.textContent = '> 100';
            row.classList.add('target-impossible');
            row.classList.remove('target-ok', 'target-warn');
        } else {
            const rounded = Math.ceil(needed * 10) / 10;
            valueEl.textContent = formatScore(rounded, 1);
            row.classList.add(needed <= 50 ? 'target-ok' : 'target-warn');
            row.classList.remove('target-impossible');
            if (needed > 50 && needed <= 100) {
                row.classList.remove('target-ok');
            }
        }
    }

    function updateStipendBadge(grade) {
        if (grade === null) {
            stipendBadge.className = 'badge stipend-badge d-none';
            stipendBadge.textContent = '';
            return;
        }

        stipendBadge.classList.remove('d-none');
        if (grade >= 90) {
            stipendBadge.className = 'badge stipend-badge bg-success';
            stipendBadge.textContent = '≥ 90';
        } else if (grade >= 70) {
            stipendBadge.className = 'badge stipend-badge bg-primary';
            stipendBadge.textContent = 'Стипендия';
        } else {
            stipendBadge.className = 'badge stipend-badge bg-secondary';
            stipendBadge.textContent = '< 70';
        }
    }

    function recalculate() {
        const rating = parseScore(ratingInput);
        const session = parseScore(sessionInput);

        TARGETS.forEach((t) => renderTargetRow(t, rating));

        if (rating !== null && session !== null) {
            const total = finalGrade(rating, session);
            finalGradeEl.textContent = formatScore(total, 2);
            finalGradeCard.classList.remove('d-none');
            updateStipendBadge(total);
        } else {
            finalGradeCard.classList.add('d-none');
            updateStipendBadge(null);
        }
    }

    [ratingInput, sessionInput].forEach((el) => {
        el.addEventListener('input', recalculate);
    });

    recalculate();
})();
