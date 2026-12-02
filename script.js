const canvas = document.getElementById('girihCanvas');
        const ctx = canvas.getContext('2d');

        let width = 0;
        let height = 0;
        let dpr = 1;

        const pointer = {
            x: -9999,
            y: -9999,
            targetOffsetX: 0,
            targetOffsetY: 0,
            currentOffsetX: 0,
            currentOffsetY: 0
        };

        function resizeCanvas() {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        window.addEventListener('resize', resizeCanvas);

        window.addEventListener('mousemove', (e) => {
            pointer.x = e.clientX;
            pointer.y = e.clientY;
            pointer.targetOffsetX = (e.clientX - width * 0.5) * -0.022;
            pointer.targetOffsetY = (e.clientY - height * 0.5) * -0.022;
        }, { passive: true });

        window.addEventListener('mouseleave', () => {
            pointer.x = -9999;
            pointer.y = -9999;
            pointer.targetOffsetX = 0;
            pointer.targetOffsetY = 0;
        });

        function drawGirihModule(cx, cy, size, phase, sweepGlow, cursorGlow) {
            const half = size * 0.5;
            const breath = Math.sin(phase);


            const outerR = size * 0.345;
            const innerR = size * (0.148 + breath * 0.022);
            const octagonR = size * (0.435 - breath * 0.012);

            const emeraldAlpha = Math.min(0.15 + sweepGlow * 0.12 + cursorGlow * 0.14, 0.36);
            const goldAlpha = Math.min(0.13 + sweepGlow * 0.16 + cursorGlow * 0.18, 0.42);

            ctx.save();
            ctx.translate(cx, cy);


            ctx.beginPath();
            for (let i = 0; i < 8; i++) {
                const angle = (i * Math.PI) / 4 + Math.PI / 8;
                const px = Math.cos(angle) * octagonR;
                const py = Math.sin(angle) * octagonR;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.strokeStyle = `rgba(16, 185, 129, ${emeraldAlpha.toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();


            ctx.beginPath();
            for (let i = 0; i < 16; i++) {
                const angle = (i * Math.PI) / 8;
                const r = i % 2 === 0 ? outerR : innerR;
                const px = Math.cos(angle) * r;
                const py = Math.sin(angle) * r;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.strokeStyle = `rgba(235, 191, 110, ${goldAlpha.toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();


            const coreR = size * (0.068 + breath * 0.008);
            ctx.beginPath();
            for (let i = 0; i < 8; i++) {
                const angle = (i * Math.PI) / 4;
                const px = Math.cos(angle) * coreR;
                const py = Math.sin(angle) * coreR;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.strokeStyle = `rgba(235, 191, 110, ${(goldAlpha * 0.85).toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();


            ctx.beginPath();
            for (let i = 0; i < 4; i++) {
                const diagAngle = (i * Math.PI) / 2 + Math.PI / 4;
                const endR = half * Math.SQRT2;
                ctx.moveTo(Math.cos(diagAngle) * octagonR, Math.sin(diagAngle) * octagonR);
                ctx.lineTo(Math.cos(diagAngle) * endR, Math.sin(diagAngle) * endR);
            }
            ctx.strokeStyle = `rgba(16, 185, 129, ${(emeraldAlpha * 0.8).toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();

            ctx.restore();
        }

        function animateGirih(timestamp) {
            const t = timestamp * 0.001;

            ctx.clearRect(0, 0, width, height);

            // Плавный параллакс
            pointer.currentOffsetX += (pointer.targetOffsetX - pointer.currentOffsetX) * 0.04;
            pointer.currentOffsetY += (pointer.targetOffsetY - pointer.currentOffsetY) * 0.04;

            const cellSize = 280;


            const driftX = ((t * 8) % cellSize) + pointer.currentOffsetX;
            const driftY = ((t * 5) % cellSize) + pointer.currentOffsetY;


            const sweepCycle = (t / 7) % 1;
            const sweepPosition = (sweepCycle * 1.6 - 0.3) * (width + height);

            const cols = Math.ceil(width / cellSize) + 3;
            const rows = Math.ceil(height / cellSize) + 3;

            for (let row = -1; row < rows; row++) {
                for (let col = -1; col < cols; col++) {
                    const cx = col * cellSize + driftX;
                    const cy = row * cellSize + driftY;

                    const phase = t * 0.65 + (col + row) * 0.38;


                    const diagCoord = cx + cy;
                    const distSweep = Math.abs(diagCoord - sweepPosition);
                    const sweepWidth = 340;
                    const sweepGlow = distSweep < sweepWidth
                        ? Math.pow(1 - distSweep / sweepWidth, 2)
                        : 0;


                    const dx = cx - pointer.x;
                    const dy = cy - pointer.y;
                    const distCursor = Math.sqrt(dx * dx + dy * dy);
                    const cursorRadius = 290;
                    const cursorGlow = distCursor < cursorRadius
                        ? Math.pow(1 - distCursor / cursorRadius, 2)
                        : 0;

                    drawGirihModule(cx, cy, cellSize, phase, sweepGlow, cursorGlow);
                }
            }

            requestAnimationFrame(animateGirih);
        }
        const slides = Array.from(document.querySelectorAll('.slide'));
        const bottomProgress = document.getElementById('bottomProgress');
        let currentIndex = 0;

        function animateNumbersInSlide(slideEl) {
            const counters = slideEl.querySelectorAll('[data-count-target]');
            counters.forEach((el) => {
                const startVal = parseInt(el.dataset.countStart || '0', 10);
                const endVal = parseInt(el.dataset.countTarget, 10);
                const prefix = el.dataset.countPrefix || '';
                const suffix = el.dataset.countSuffix || '';
                const duration = 1100;
                let startTime = null;

                function tick(now) {
                    if (!startTime) startTime = now;
                    const elapsed = now - startTime;
                    const progress = Math.min(elapsed / duration, 1);
                    const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
                    const value = Math.round(startVal + (endVal - startVal) * eased);
                    el.textContent = `${prefix}${value}${suffix}`;
                    if (progress < 1) {
                        requestAnimationFrame(tick);
                    }
                }

                requestAnimationFrame(tick);
            });
        }

        function goToSlide(nextIndex) {
            if (nextIndex < 0 || nextIndex >= slides.length || nextIndex === currentIndex) return;

            currentIndex = nextIndex;

            slides.forEach((slide, idx) => {
                slide.classList.remove('active', 'prev');
                if (idx === currentIndex) {
                    slide.classList.add('active');
                    animateNumbersInSlide(slide);
                } else if (idx < currentIndex) {
                    slide.classList.add('prev');
                }
            });

            const pct = ((currentIndex + 1) / slides.length) * 100;
            bottomProgress.style.width = `${pct}%`;
        }


        window.addEventListener('keydown', (e) => {
            if (['ArrowRight', 'ArrowDown', 'Space', 'Enter'].includes(e.code)) {
                e.preventDefault();
                goToSlide(currentIndex + 1);
            } else if (['ArrowLeft', 'ArrowUp', 'Backspace'].includes(e.code)) {
                e.preventDefault();
                goToSlide(currentIndex - 1);
            }
        });


        window.addEventListener('click', (e) => {
            if (e.clientX < window.innerWidth * 0.25) {
                goToSlide(currentIndex - 1);
            } else {
                goToSlide(currentIndex + 1);
            }
        });


        let touchStartX = 0;
        window.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].clientX;
        }, { passive: true });

        window.addEventListener('touchend', (e) => {
            const deltaX = touchStartX - e.changedTouches[0].clientX;
            if (deltaX > 45) {
                goToSlide(currentIndex + 1);
            } else if (deltaX < -45) {
                goToSlide(currentIndex - 1);
            }
        }, { passive: true });

        window.onload = function () {
            resizeCanvas();
            requestAnimationFrame(animateGirih);
            bottomProgress.style.width = `${(1 / slides.length) * 100}%`;
        };