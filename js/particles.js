(function () {
  function initParticleCanvas(canvas) {
    var ctx = canvas.getContext('2d');
    if (!ctx) return null;

    var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var animationFrameId = 0;
    var width = 0;
    var height = 0;
    var pointer = { x: -9999, y: -9999, active: false };
    var particles = [];

    function createParticles(w, h) {
      var area = w * h;
      var count = Math.max(24, Math.min(52, Math.round(area / 32000)));
      var next = [];

      for (var i = 0; i < count; i++) {
        var isAccent = i % 5 === 0;
        next.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.34,
          vy: (Math.random() - 0.5) * 0.34,
          radius: isAccent ? 2.6 : 1.8 + Math.random() * 1.1,
          isAccent: isAccent,
          alpha: isAccent ? 0.92 : 0.45 + Math.random() * 0.25,
        });
      }
      particles = next;
    }

    function resize() {
      var parent = canvas.parentElement;
      if (!parent) return;
      var rect = parent.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createParticles(width, height);
      if (prefersReducedMotion) drawFrame();
    }

    function drawFrame() {
      if (width === 0 || height === 0) {
        if (!prefersReducedMotion) {
          animationFrameId = requestAnimationFrame(drawFrame);
        }
        return;
      }

      ctx.clearRect(0, 0, width, height);
      var linkDistance = 175;

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];

        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;

          if (pointer.active) {
            var pdx = p.x - pointer.x;
            var pdy = p.y - pointer.y;
            var pdist = Math.hypot(pdx, pdy);
            if (pdist > 0 && pdist < 130) {
              var push = ((130 - pdist) / 130) * 0.35;
              p.x += (pdx / pdist) * push;
              p.y += (pdy / pdist) * push;
            }
          }

          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
          if (p.y < -10) p.y = height + 10;
          if (p.y > height + 10) p.y = -10;
        }

        for (var j = i + 1; j < particles.length; j++) {
          var q = particles[j];
          var dx = p.x - q.x;
          var dy = p.y - q.y;
          var dist = Math.hypot(dx, dy);

          if (dist < linkDistance) {
            var lineAlpha = (1 - dist / linkDistance) * 0.11;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle =
              p.isAccent || q.isAccent
                ? 'rgba(235, 77, 109, ' + lineAlpha * 1.15 + ')'
                : 'rgba(17, 17, 17, ' + lineAlpha + ')';
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }
      }

      for (var k = 0; k < particles.length; k++) {
        var pt = particles[k];
        if (pt.isAccent) {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 10.5, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(235, 77, 109, 0.11)';
          ctx.fill();

          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(235, 77, 109, ' + pt.alpha + ')';
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(17, 17, 17, ' + pt.alpha + ')';
          ctx.fill();
        }
      }

      if (!prefersReducedMotion) {
        animationFrameId = requestAnimationFrame(drawFrame);
      }
    }

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', function (e) {
      var rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    });
    window.addEventListener('pointerleave', function () {
      pointer.active = false;
    });

    resize();
    if (!prefersReducedMotion) {
      animationFrameId = requestAnimationFrame(drawFrame);
    } else {
      drawFrame();
    }

    return {
      refreshSize: resize,
      destroy: function () {
        if (animationFrameId) cancelAnimationFrame(animationFrameId);
      },
    };
  }

  window.initAllParticleCanvases = function () {
    var canvases = document.querySelectorAll('[data-particles-canvas]');
    var instances = [];
    for (var i = 0; i < canvases.length; i++) {
      var inst = initParticleCanvas(canvases[i]);
      if (inst) instances.push(inst);
    }
    return instances;
  };
})();
