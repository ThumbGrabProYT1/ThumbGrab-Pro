

// ============================================
// THUMBGRAB PRO - COMPLETE JAVASCRIPT
// ============================================

(function() {
    'use strict';

    // ========== THEME ==========
    let isDark = true;
    const themeBtn = document.getElementById('themeBtn');

    function initTheme() {
        const saved = localStorage.getItem('thumbgrab-theme');
        if (saved !== null) {
            isDark = saved === 'dark';
        }
        applyTheme();
    }

    function applyTheme() {
        document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
        if (themeBtn) themeBtn.textContent = isDark ? '🌙' : '☀️';
        localStorage.setItem('thumbgrab-theme', isDark ? 'dark' : 'light');
    }

    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            isDark = !isDark;
            applyTheme();
        });
    }

    // ========== NAVIGATION ==========
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const navMenu = document.getElementById('navMenu');

    if (hamburgerBtn) {
        hamburgerBtn.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }

    document.addEventListener('click', (e) => {
        if (!e.target.closest('header') && navMenu.classList.contains('active')) {
            navMenu.classList.remove('active');
        }
    });

    // Page Navigation
    window.navigateTo = function(pageName) {
        // Hide all pages
        document.querySelectorAll('.page-section').forEach(p => p.style.display = 'none');
        
        // Show selected page
        const pageEl = document.getElementById('page-' + pageName);
        if (pageEl) {
            pageEl.style.display = 'block';
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        
        // Update nav active state
        document.querySelectorAll('.nav-menu a').forEach(a => a.classList.remove('active'));
        const activeLink = document.querySelector(`.nav-menu a[data-page="${pageName}"]`);
        if (activeLink) activeLink.classList.add('active');
        
        // Close mobile menu
        navMenu.classList.remove('active');
        
        // Reset home elements visibility
        if (pageName === 'home') {
            document.getElementById('emptyState').style.display = 'block';
            document.getElementById('results').innerHTML = '';
            document.getElementById('statsBar').classList.remove('show');
            document.getElementById('errBox').classList.remove('show');
        }
    };

    // ========== LIGHTBOX ==========
    let currentZoom = 1;

    window.openLightbox = function(src) {
        const lb = document.getElementById('lb');
        const img = document.getElementById('lbImg');
        if (lb && img) {
            img.src = src;
            currentZoom = 1;
            img.style.transform = 'scale(1)';
            lb.classList.add('on');
            document.body.style.overflow = 'hidden';
        }
    };

    window.closeLightbox = function() {
        const lb = document.getElementById('lb');
        if (lb) {
            lb.classList.remove('on');
            document.body.style.overflow = '';
            currentZoom = 1;
            const img = document.getElementById('lbImg');
            if (img) img.style.transform = 'scale(1)';
        }
    };

    window.zoomLightbox = function(delta) {
        const img = document.getElementById('lbImg');
        if (img) {
            currentZoom = Math.max(0.3, Math.min(5, currentZoom + delta));
            img.style.transform = `scale(${currentZoom})`;
        }
    };

    window.resetZoom = function() {
        const img = document.getElementById('lbImg');
        if (img) {
            currentZoom = 1;
            img.style.transform = 'scale(1)';
        }
    };

    document.addEventListener('keydown', (e) => {
        const lb = document.getElementById('lb');
        if (lb && lb.classList.contains('on')) {
            switch(e.key) {
                case 'Escape': closeLightbox(); break;
                case '+': case '=': e.preventDefault(); zoomLightbox(0.3); break;
                case '-': e.preventDefault(); zoomLightbox(-0.3); break;
                case '0': resetZoom(); break;
            }
        }
    });

    // ========== CONTACT FORM ==========
    window.handleContact = function(e) {
        e.preventDefault();
        document.getElementById('contactForm').style.display = 'none';
        document.getElementById('contactSuccess').style.display = 'block';
    };

    // ========== THUMBNAIL EXTRACTION ==========
    function extractVideoId(url) {
        if (!url) return null;
        url = url.trim();

        let match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
        if (match) return { id: match[1], type: match[0].includes('youtu.be') ? 'Short URL' : 'Watch URL' };

        match = url.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/);
        if (match) return { id: match[1], type: 'Embed URL' };

        match = url.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/);
        if (match) return { id: match[1], type: 'Shorts URL' };

        match = url.match(/youtube\.com\/live\/([a-zA-Z0-9_-]{11})/);
        if (match) return { id: match[1], type: 'Live URL' };

        if (/^[a-zA-Z0-9_-]{11}$/.test(url)) return { id: url, type: 'Direct ID' };

        return null;
    }

    const QUALITIES = [
        { key: 'maxresdefault', label: 'MAX HD', sub: '1280×720', cls: 'maxres' },
        { key: 'sddefault', label: 'SD', sub: '640×480', cls: 'hq' },
        { key: 'hqdefault', label: 'HQ', sub: '480×360', cls: 'hq' },
        { key: 'mqdefault', label: 'MQ', sub: '320×180', cls: 'mq' },
        { key: 'default', label: 'Standard', sub: '120×90', cls: 'sd' },
        { key: '0', label: 'Alt 0', sub: '480×360', cls: 'mq' },
        { key: '1', label: 'Alt 1', sub: '480×360', cls: 'mq' },
        { key: '2', label: 'Alt 2', sub: '480×360', cls: 'mq' },
        { key: '3', label: 'Alt 3', sub: '480×360', cls: 'mq' }
    ];

    function getThumbUrl(videoId, quality) {
        return `https://img.youtube.com/vi/${videoId}/${quality}.jpg`;
    }

    function checkImage(url, qualityKey) {
        return new Promise((resolve) => {
            const img = new Image();
            const timeout = setTimeout(() => { img.src = ''; resolve(null); }, 4000);

            img.onload = () => {
                clearTimeout(timeout);
                const isFake = qualityKey !== 'default' && img.naturalWidth === 120 && img.naturalHeight === 90;
                resolve(isFake ? null : img);
            };

            img.onerror = () => { clearTimeout(timeout); resolve(null); };
            img.src = url + '?_=' + Date.now();
        });
    }

    async function downloadThumb(url, filename, btn) {
        if (btn) { btn.disabled = true; btn.textContent = '⏳'; }

        try {
            const proxyUrl = 'https://corsproxy.io/?' + encodeURIComponent(url);
            const resp = await fetch(proxyUrl);
            if (!resp.ok) throw new Error('Fetch failed');
            
            const blob = await resp.blob();
            const blobUrl = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = blobUrl;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            setTimeout(() => { URL.revokeObjectURL(blobUrl); a.remove(); }, 2000);

            if (btn) { btn.textContent = '✓ تم'; setTimeout(() => { btn.textContent = '⬇ تحميل'; btn.disabled = false; }, 2000); }
            return true;
        } catch {
            window.open(url, '_blank');
            if (btn) { btn.textContent = '⬇ تحميل'; btn.disabled = false; }
            return false;
        }
    }

    async function copyUrl(text, btn) {
        try {
            await navigator.clipboard.writeText(text);
            if (btn) {
                const orig = btn.textContent;
                btn.textContent = '✓';
                btn.classList.add('copied');
                setTimeout(() => { btn.textContent = orig; btn.classList.remove('copied'); }, 2000);
            }
        } catch {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.cssText = 'position:fixed;opacity:0;';
            document.body.appendChild(ta);
            ta.focus(); ta.select();
            try { document.execCommand('copy'); if (btn) { btn.textContent = '✓'; btn.classList.add('copied'); } }
            catch { if (btn) btn.textContent = '✗'; }
            ta.remove();
            if (btn) setTimeout(() => { btn.textContent = '⎘'; btn.classList.remove('copied'); }, 2000);
        }
    }

    function createCard(q, url, videoId, idx) {
        const card = document.createElement('div');
        card.className = 'thumb-card';
        card.style.animationDelay = (idx * 0.06) + 's';

        card.innerHTML = `
            <div class="img-wrap">
                <img src="${url}" alt="${q.label}" loading="lazy" />
                <span class="qbadge ${q.cls}">${q.label}</span>
                <span class="res-tag">${q.sub}</span>
            </div>
            <div class="card-body">
                <div class="card-name">${q.label} — ${q.sub}</div>
                <div class="card-url" title="${url}">${url}</div>
                <div class="card-actions">
                    <button class="abtn open">↗ فتح</button>
                    <button class="abtn dl">⬇ تحميل</button>
                    <button class="abtn cp">⎘</button>
                </div>
            </div>
        `;

        card.querySelector('.img-wrap').onclick = () => openLightbox(url);
        card.querySelector('.abtn.open').onclick = () => window.open(url, '_blank');
        
        const dlBtn = card.querySelector('.abtn.dl');
        dlBtn.onclick = (e) => { e.stopPropagation(); downloadThumb(url, `${videoId}_${q.key}.jpg`, dlBtn); };
        
        const cpBtn = card.querySelector('.abtn.cp');
        cpBtn.onclick = (e) => { e.stopPropagation(); copyUrl(url, cpBtn); };

        return card;
    }

    function showError(msg) {
        const errBox = document.getElementById('errBox');
        const errMsg = document.getElementById('errMsg');
        if (errBox && errMsg) {
            errMsg.textContent = msg;
            errBox.classList.add('show');
        }
    }

    async function grabThumbnails() {
        const input = document.getElementById('urlInput');
        const errBox = document.getElementById('errBox');
        const loader = document.getElementById('loader');
        const results = document.getElementById('results');
        const emptyState = document.getElementById('emptyState');
        const statsBar = document.getElementById('statsBar');
        const grabBtn = document.getElementById('grabBtn');

        errBox.classList.remove('show');
        results.innerHTML = '';
        statsBar.classList.remove('show');
        if (emptyState) emptyState.style.display = 'none';

        if (!input || !input.value.trim()) {
            showError('الرجاء لصق رابط YouTube أولاً.');
            return;
        }

        const videoData = extractVideoId(input.value);
        if (!videoData) {
            showError('لم يتم العثور على معرف YouTube صالح. تأكد من الرابط.');
            if (emptyState) emptyState.style.display = 'block';
            return;
        }

        const videoId = videoData.id;
        loader.classList.add('on');
        grabBtn.disabled = true;

        try {
            const checks = await Promise.all(
                QUALITIES.map(async q => {
                    const url = getThumbUrl(videoId, q.key);
                    const img = await checkImage(url, q.key);
                    return img ? { q, url } : null;
                })
            );

            const valid = checks.filter(Boolean);
            loader.classList.remove('on');
            grabBtn.disabled = false;

            if (!valid.length) {
                showError('لم يتم العثور على صور. قد يكون الفيديو خاصاً.');
                if (emptyState) emptyState.style.display = 'block';
                return;
            }

            document.getElementById('sFound').textContent = valid.length;
            document.getElementById('sRes').textContent = valid[0].q.sub;
            document.getElementById('sId').textContent = videoId;
            statsBar.classList.add('show');

            const hdr = document.createElement('div');
            hdr.className = 'results-hdr';
            hdr.innerHTML = `
                <div class="results-title">📷 صور الفيديو: <code dir="ltr">${videoId}</code></div>
                <button class="download-all-btn" id="downloadAllBtn">📥 تحميل الكل (${valid.length})</button>
                <span class="results-count">${valid.length} جودة</span>
            `;

            const vidBar = document.createElement('div');
            vidBar.className = 'vid-bar';
            const urlText = input.value.length > 70 ? input.value.substring(0, 70) + '...' : input.value;
            vidBar.innerHTML = `<span>🔗 الرابط:</span><code>${urlText}</code><span style="margin-right:auto;">📋 النوع: ${videoData.type}</span>`;

            const grid = document.createElement('div');
            grid.className = 'cards-grid';
            valid.forEach((item, i) => grid.appendChild(createCard(item.q, item.url, videoId, i)));

            results.appendChild(hdr);
            results.appendChild(vidBar);
            results.appendChild(grid);

            document.getElementById('downloadAllBtn').addEventListener('click', async function() {
                this.disabled = true;
                this.textContent = '⏳ جاري التحميل...';
                for (let i = 0; i < valid.length; i++) {
                    await downloadThumb(valid[i].url, `${videoId}_${valid[i].q.key}.jpg`, null);
                    await new Promise(r => setTimeout(r, 400));
                }
                this.textContent = '✅ تم';
                setTimeout(() => { this.innerHTML = `📥 تحميل الكل (${valid.length})`; this.disabled = false; }, 2500);
            });

            setTimeout(() => results.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);

        } catch (err) {
            console.error(err);
            loader.classList.remove('on');
            grabBtn.disabled = false;
            showError('حدث خطأ. حاول مرة أخرى.');
        }
    }

    // ========== EVENT LISTENERS ==========
    document.addEventListener('DOMContentLoaded', () => {
        initTheme();

        document.getElementById('grabBtn').addEventListener('click', grabThumbnails);

        const urlInput = document.getElementById('urlInput');
        urlInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') { e.preventDefault(); grabThumbnails(); }
        });

        urlInput.addEventListener('paste', () => {
            setTimeout(() => { if (urlInput.value.trim()) grabThumbnails(); }, 150);
        });

        urlInput.addEventListener('input', () => {
            document.getElementById('errBox').classList.remove('show');
        });
    });

})();