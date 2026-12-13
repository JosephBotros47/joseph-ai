(function () {
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var SVG_WIDTH = 1000;
  var SVG_HEIGHT = 176;

  window.initWavyUnlockSlider = function (descriptors, onUnlock) {
    var shell = document.getElementById('wavy-slider-shell');
    var trackPath = document.getElementById('wavy-track-path');
    var progressPath = document.getElementById('wavy-progress-path');
    var nodesLayer = document.getElementById('wavy-nodes-layer');
    var mobileDescriptorsEl = document.getElementById('wavy-mobile-descriptors');
    var handleBtn = document.getElementById('wavy-handle-btn');
    var percentLabel = document.getElementById('wavy-percent-label');
    var statusText = document.getElementById('wavy-status-text');
    var lockIcon = document.getElementById('wavy-lock-icon');
    var endpointRing = document.getElementById('wavy-endpoint-ring');
    var endpointCore = document.getElementById('wavy-endpoint-core');

    if (!shell || !trackPath || !progressPath || !handleBtn) return null;

    var pathLength = trackPath.getTotalLength() || 1060;
    var progress = 0;
    var isDragging = false;
    var isUnlocked = false;
    var springFrame = null;
    var nodeElements = [];
    var mobileNodeSpans = [];

    progressPath.style.strokeDasharray = String(pathLength);
    progressPath.style.strokeDashoffset = String(pathLength);

    // Build SVG milestone nodes & mobile text labels
    nodesLayer.textContent = '';
    mobileDescriptorsEl.textContent = '';

    descriptors.forEach(function (node, idx) {
      var pt = trackPath.getPointAtLength(node.progressThreshold * pathLength);
      var group = document.createElementNS(SVG_NS, 'g');

      var circle = document.createElementNS(SVG_NS, 'circle');
      circle.setAttribute('cx', String(pt.x));
      circle.setAttribute('cy', String(pt.y));
      circle.setAttribute('r', '4.5');
      circle.setAttribute('fill', '#faf7f3');
      circle.setAttribute('stroke', 'rgba(17, 17, 17, 0.35)');
      circle.setAttribute('stroke-width', '2');

      var label = document.createElementNS(SVG_NS, 'text');
      label.setAttribute('x', String(pt.x));
      label.setAttribute('y', String(pt.y + 27));
      label.setAttribute('text-anchor', 'middle');
      label.setAttribute('fill', 'rgba(17, 17, 17, 0.5)');
      label.setAttribute('font-size', '11.5');
      label.setAttribute('font-weight', '500');
      label.setAttribute('class', 'wavy-node-label font-body');
      label.textContent = node.label;

      group.appendChild(circle);
      group.appendChild(label);
      nodesLayer.appendChild(group);

      nodeElements.push({
        threshold: node.progressThreshold,
        circle: circle,
        label: label,
      });

      var mobileSpan = document.createElement('span');
      mobileSpan.textContent = node.label;
      mobileDescriptorsEl.appendChild(mobileSpan);
      mobileNodeSpans.push({ threshold: node.progressThreshold, el: mobileSpan });

      if (idx < descriptors.length - 1) {
        var dot = document.createElement('span');
        dot.setAttribute('aria-hidden', 'true');
        dot.textContent = '·';
        mobileDescriptorsEl.appendChild(dot);
      }
    });

    function renderProgress(val) {
      progress = Math.max(0, Math.min(1, val));
      var pct = Math.round(progress * 100);
      var pt = trackPath.getPointAtLength(progress * pathLength);

      handleBtn.style.left = (pt.x / SVG_WIDTH) * 100 + '%';
      handleBtn.style.top = (pt.y / SVG_HEIGHT) * 100 + '%';
      handleBtn.setAttribute('aria-valuenow', String(pct));
      percentLabel.textContent = pct + '%';

      progressPath.style.strokeDashoffset = String(Math.max(0, pathLength * (1 - progress)));

      nodeElements.forEach(function (item) {
        var reached = progress >= item.threshold - 0.02;
        item.circle.setAttribute('r', reached ? '6.5' : '4.5');
        item.circle.setAttribute('fill', reached ? '#eb4d6d' : '#faf7f3');
        item.circle.setAttribute('stroke', reached ? '#111111' : 'rgba(17, 17, 17, 0.35)');
        item.label.setAttribute('fill', reached ? '#111111' : 'rgba(17, 17, 17, 0.5)');
        item.label.setAttribute('font-weight', reached ? '700' : '500');
      });

      mobileNodeSpans.forEach(function (item) {
        if (progress >= item.threshold - 0.02) {
          item.el.classList.add('is-reached');
        } else {
          item.el.classList.remove('is-reached');
        }
      });
    }

    function setUnlockedVisuals(unlocked) {
      if (unlocked) {
        handleBtn.classList.add('is-unlocked');
        handleBtn.classList.remove('is-dragging');
        handleBtn.innerHTML =
          '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
        statusText.textContent = 'Services unlocked — entering';
        lockIcon.classList.add('is-unlocked');
        lockIcon.innerHTML =
          '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>';
        endpointRing.setAttribute('fill', 'rgba(235, 77, 109, 0.18)');
        endpointRing.setAttribute('stroke', '#eb4d6d');
        endpointRing.removeAttribute('stroke-dasharray');
        endpointCore.setAttribute('fill', '#eb4d6d');
      } else {
        handleBtn.classList.remove('is-unlocked', 'is-dragging');
        handleBtn.innerHTML =
          '<svg width="24" height="24" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 2 C17.2 10.4, 21.6 14.8, 30 16 C21.6 17.2, 17.2 21.6, 16 30 C14.8 21.6, 10.4 17.2, 2 16 C10.4 14.8, 14.8 10.4, 16 2 Z" fill="currentColor"/></svg>';
        statusText.textContent = 'Drag the star along the wave to unlock AI & Data services';
        lockIcon.classList.remove('is-unlocked');
        lockIcon.innerHTML =
          '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>';
        endpointRing.setAttribute('fill', 'rgba(17, 17, 17, 0.04)');
        endpointRing.setAttribute('stroke', 'rgba(17, 17, 17, 0.35)');
        endpointRing.setAttribute('stroke-dasharray', '3 3');
        endpointCore.setAttribute('fill', 'rgba(17, 17, 17, 0.48)');
      }
    }

    function triggerUnlock() {
      if (isUnlocked) return;
      isUnlocked = true;
      isDragging = false;
      if (springFrame) {
        cancelAnimationFrame(springFrame);
        springFrame = null;
      }
      renderProgress(1);
      setUnlockedVisuals(true);

      window.setTimeout(function () {
        if (typeof onUnlock === 'function') onUnlock();
      }, 340);
    }

    function springBackToStart(fromVal) {
      if (springFrame) cancelAnimationFrame(springFrame);
      var startTime = performance.now();
      var duration = 360;

      function step(now) {
        var elapsed = now - startTime;
        var t = Math.min(1, elapsed / duration);
        var eased = 1 - Math.pow(1 - t, 3);
        renderProgress(fromVal * (1 - eased));
        if (t < 1 && !isUnlocked && !isDragging) {
          springFrame = requestAnimationFrame(step);
        } else {
          if (!isUnlocked && !isDragging) renderProgress(0);
          springFrame = null;
        }
      }

      springFrame = requestAnimationFrame(step);
    }

    function updateFromClientX(clientX) {
      if (isUnlocked) return;
      var rect = shell.getBoundingClientRect();
      var startPixel = rect.left + (40 / SVG_WIDTH) * rect.width;
      var endPixel = rect.left + (960 / SVG_WIDTH) * rect.width;
      var span = Math.max(1, endPixel - startPixel);
      var raw = (clientX - startPixel) / span;
      var clamped = Math.max(0, Math.min(1, raw));

      renderProgress(clamped);
      if (clamped >= 0.965) {
        triggerUnlock();
      }
    }

    handleBtn.addEventListener('pointerdown', function (e) {
      if (isUnlocked) return;
      if (springFrame) {
        cancelAnimationFrame(springFrame);
        springFrame = null;
      }
      e.preventDefault();
      isDragging = true;
      handleBtn.classList.add('is-dragging');
      updateFromClientX(e.clientX);
    });

    window.addEventListener('pointermove', function (e) {
      if (!isDragging || isUnlocked) return;
      updateFromClientX(e.clientX);
    });

    function handlePointerRelease() {
      if (!isDragging) return;
      isDragging = false;
      handleBtn.classList.remove('is-dragging');
      if (!isUnlocked) {
        if (progress >= 0.965) {
          triggerUnlock();
        } else {
          springBackToStart(progress);
        }
      }
    }

    window.addEventListener('pointerup', handlePointerRelease);
    window.addEventListener('pointercancel', handlePointerRelease);

    handleBtn.addEventListener('keydown', function (e) {
      if (isUnlocked) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        var next = Math.min(1, progress + 0.14);
        renderProgress(next);
        if (next >= 0.965) triggerUnlock();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        renderProgress(Math.max(0, progress - 0.14));
      } else if (e.key === 'End' || e.key === 'Enter') {
        e.preventDefault();
        triggerUnlock();
      } else if (e.key === 'Home') {
        e.preventDefault();
        renderProgress(0);
      }
    });

    renderProgress(0);

    return {
      reset: function () {
        isUnlocked = false;
        isDragging = false;
        if (springFrame) {
          cancelAnimationFrame(springFrame);
          springFrame = null;
        }
        setUnlockedVisuals(false);
        renderProgress(0);
      },
    };
  };
})();
