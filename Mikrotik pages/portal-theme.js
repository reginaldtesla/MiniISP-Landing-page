(function () {
    var KEY = 'hp-landing-theme';

    function getTheme() {
        return localStorage.getItem(KEY) === 'light' ? 'light' : 'dark';
    }

    function setTheme(theme) {
        document.documentElement.classList.toggle('dark', theme === 'dark');
        localStorage.setItem(KEY, theme);
    }

    function initTheme() {
        if (!document.body.classList.contains('portal-page')) return;
        setTheme(getTheme());
        document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                setTheme(getTheme() === 'dark' ? 'light' : 'dark');
            });
        });
    }

    function initParticles() {
        var motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
        var canvas = document.createElement('canvas');
        var context = canvas.getContext('2d');
        if (!context) return;

        canvas.className = 'site-particles';
        canvas.setAttribute('aria-hidden', 'true');
        document.body.appendChild(canvas);

        var width = 0;
        var height = 0;
        var pixelRatio = 1;
        var particles = [];
        var pointer = null;
        var animationFrame = 0;
        var previousTime = 0;

        function makeParticle(randomY) {
            return {
                x: Math.random() * width,
                y: randomY ? Math.random() * height : -8,
                radius: 1 + Math.random() * 1.8,
                opacity: 0.16 + Math.random() * 0.42,
                fall: 0.2 + Math.random() * 0.45,
                drift: (Math.random() - 0.5) * 0.24,
                vx: 0,
                vy: 0
            };
        }

        function resize() {
            width = window.innerWidth;
            height = window.innerHeight;
            pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(width * pixelRatio);
            canvas.height = Math.round(height * pixelRatio);
            context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

            var count = Math.min(64, Math.max(20, Math.round((width * height) / 22000)));
            particles = Array.from({ length: count }, function () {
                return makeParticle(true);
            });
        }

        function drawParticle(particle) {
            context.beginPath();
            context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            context.fillStyle = 'rgba(235, 248, 255, ' + particle.opacity + ')';
            context.fill();
        }

        function animate(time) {
            if (document.hidden || motionPreference.matches) return;

            var elapsed = previousTime ? Math.min((time - previousTime) / 16.67, 2) : 1;
            previousTime = time;
            context.clearRect(0, 0, width, height);
            context.globalCompositeOperation = 'difference';

            particles.forEach(function (particle) {
                particle.vx *= 0.94;
                particle.vy *= 0.94;

                if (pointer) {
                    var dx = particle.x - pointer.x;
                    var dy = particle.y - pointer.y;
                    var distance = Math.sqrt(dx * dx + dy * dy);
                    var radius = 105;

                    if (distance > 0 && distance < radius) {
                        var force = (1 - distance / radius) * 0.38;
                        particle.vx += (dx / distance) * force * elapsed;
                        particle.vy += (dy / distance) * force * elapsed;
                    }
                }

                particle.vx = Math.max(-3, Math.min(3, particle.vx));
                particle.vy = Math.max(-3, Math.min(3, particle.vy));
                particle.x += (particle.vx + particle.drift) * elapsed;
                particle.y += (particle.vy + particle.fall) * elapsed;

                if (particle.y > height + 8) {
                    particle.y = -8;
                    particle.x = Math.random() * width;
                    particle.vy = 0;
                }
                if (particle.x < -8) particle.x = width + 8;
                if (particle.x > width + 8) particle.x = -8;

                drawParticle(particle);
            });
        }

        function start() {
            if (!animationFrame && !document.hidden && !motionPreference.matches) {
                previousTime = 0;
                animationFrame = window.requestAnimationFrame(function tick(time) {
                    animate(time);
                    if (!document.hidden && !motionPreference.matches) {
                        animationFrame = window.requestAnimationFrame(tick);
                    } else {
                        animationFrame = 0;
                    }
                });
            }
        }

        function stop() {
            if (animationFrame) window.cancelAnimationFrame(animationFrame);
            animationFrame = 0;
            previousTime = 0;
        }

        window.addEventListener('pointermove', function (event) {
            if (event.pointerType === 'touch') return;
            pointer = { x: event.clientX, y: event.clientY };
        }, { passive: true });

        window.addEventListener('blur', function () {
            pointer = null;
        });

        document.addEventListener('visibilitychange', function () {
            if (document.hidden) stop();
            else start();
        });

        function onMotionPreferenceChange(event) {
            if (event.matches) stop();
            else start();
        }

        if (motionPreference.addEventListener) {
            motionPreference.addEventListener('change', onMotionPreferenceChange);
        } else {
            motionPreference.addListener(onMotionPreferenceChange);
        }

        window.addEventListener('resize', resize, { passive: true });

        resize();
        start();
    }

    function init() {
        initTheme();
        initParticles();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
