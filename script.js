/**
 * MOVIN Studio — Interactive Portfolio & Digital Agency Script
 * Clean Vanilla ES6+ JavaScript (No external framework dependencies besides Leaflet v1.9.4)
 */

(() => {
  'use strict';

  // Ganti nomor WhatsApp di bawah ini dengan nomor resmi MOVIN Studio (format internasional tanpa '+')
  const WHATSAPP_NUMBER = '6281200000000';

  const FALLBACK_COORDS = {
    lat: 5.5483,
    lng: 95.3238,
    label: 'Banda Aceh (Default)',
  };

  const SIMULATION_PRESETS = {
    'banda-aceh': { lat: 5.5483, lng: 95.3238, label: 'Simulasi: Banda Aceh' },
    sabang: { lat: 5.8935, lng: 95.3214, label: 'Simulasi: Kota Sabang' },
    takengon: { lat: 4.6295, lng: 96.8465, label: 'Simulasi: Takengon' },
  };

  const ACEH_LOCATIONS = [
    {
      id: 'baiturrahman',
      name: 'Masjid Raya Baiturrahman',
      category: 'Wisata Religi & Ikon Aceh',
      filterGroup: 'wisata',
      lat: 5.5536,
      lng: 95.3171,
      description: 'Masjid bersejarah kebanggaan masyarakat Aceh dengan arsitektur megah dan payung elektrik di jantung Banda Aceh.',
    },
    {
      id: 'museum-tsunami',
      name: 'Museum Tsunami Aceh',
      category: 'Edukasi & Sejarah',
      filterGroup: 'wisata',
      lat: 5.5476,
      lng: 95.3147,
      description: 'Monumen edukatif karya Ridwan Kamil untuk mengenang tragedi 2004 sekaligus pusat simulasi mitigasi bencana.',
    },
    {
      id: 'kopi-solong',
      name: 'Kopi Solong Ulee Kareng',
      category: 'Kuliner & Warkop Legendaris',
      filterGroup: 'kuliner',
      lat: 5.5453,
      lng: 95.3596,
      description: 'Warung kopi legendaris sejak 1974 yang menyajikan racikan kopi robusta khas Ulee Kareng dan kue tradisional Aceh.',
    },
    {
      id: 'ulee-lheue',
      name: 'Pelabuhan Ulee Lheue',
      category: 'Transportasi & Penyeberangan',
      filterGroup: 'transportasi',
      lat: 5.5579,
      lng: 95.2856,
      description: 'Pelabuhan utama penyeberangan kapal cepat & ferry menuju Pulau Weh (Sabang) dengan panorama senja menawan.',
    },
    {
      id: 'pantai-lampuuk',
      name: 'Pantai Lampuuk',
      category: 'Wisata Bahari',
      filterGroup: 'wisata',
      lat: 5.4859,
      lng: 95.2287,
      description: 'Pantai pasir putih membentang luas di Aceh Besar dengan ombak berselancar dan deretan kuliner ikan bakar tepi laut.',
    },
    {
      id: 'bandara-sim',
      name: 'Bandara Sultan Iskandar Muda',
      category: 'Transportasi Udara',
      filterGroup: 'transportasi',
      lat: 5.5235,
      lng: 95.4204,
      description: 'Gerbang udara internasional Aceh di Blang Bintang dengan akses cepat menuju pusat kota Banda Aceh.',
    },
    {
      id: 'pantai-iboih',
      name: 'Pantai Iboih Sabang',
      category: 'Wisata Snorkeling',
      filterGroup: 'wisata',
      lat: 5.8698,
      lng: 95.2588,
      description: 'Destinasi bahari jernih di Pulau Weh, pintu gerbang menuju taman laut Pulau Rubiah yang kaya terumbu karang.',
    },
    {
      id: 'laut-tawar',
      name: 'Danau Laut Tawar Takengon',
      category: 'Wisata Dataran Tinggi',
      filterGroup: 'wisata',
      lat: 4.6134,
      lng: 96.8855,
      description: 'Danau luas berhawa sejuk di Tanah Gayo yang dikelilingi perbukitan hijau dan sentra kopi arabika kelas dunia.',
    },
  ];

  function getCategorySvgIcon(filterGroup) {
    if (filterGroup === 'kuliner') {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>';
    }
    if (filterGroup === 'transportasi') {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>';
  }

  /* ======================== UTILITIES ======================== */
  function openWhatsApp(message) {
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * Menghitung jarak garis lurus antara dua koordinat bumi dalam kilometer (Rumus Haversine).
   */
  function haversineDistanceKm(lat1, lng1, lat2, lng2) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  function formatDistance(km) {
    if (km < 1) {
      return `${Math.round(km * 1000)} m`;
    }
    return `${km.toFixed(1)} km`;
  }

  function formatDuration(minutes) {
    const rounded = Math.max(1, Math.round(minutes));
    if (rounded < 60) {
      return `${rounded} mnt`;
    }
    const hours = Math.floor(rounded / 60);
    const rem = rounded % 60;
    return rem > 0 ? `${hours} j ${rem} mnt` : `${hours} jam`;
  }

  function estimateTravelTimes(km) {
    return {
      motor: formatDuration((km / 42) * 60),
      mobil: formatDuration((km / 34) * 60),
    };
  }

  /* ======================== NAVBAR & MOBILE DRAWER ======================== */
  function initNavigation() {
    const navbar = document.getElementById('site-navbar');
    const toggleBtn = document.getElementById('mobile-menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    const desktopLinks = document.querySelectorAll('.nav-link');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link, .mobile-cta-link');
    const sections = document.querySelectorAll('main section[id]');

    function setDrawerOpen(isOpen) {
      if (!toggleBtn || !drawer) return;
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      toggleBtn.setAttribute('aria-label', isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi');
      drawer.classList.toggle('is-open', isOpen);
      drawer.setAttribute('aria-hidden', String(!isOpen));
    }

    if (toggleBtn && drawer) {
      toggleBtn.addEventListener('click', () => {
        const currentlyOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
        setDrawerOpen(!currentlyOpen);
      });

      // Tutup drawer otomatis saat link atau CTA di dalam drawer diklik
      mobileLinks.forEach((link) => {
        link.addEventListener('click', () => {
          setDrawerOpen(false);
        });
      });

      // Tutup drawer saat menekan Escape atau layar diperlebar ke desktop
      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
          setDrawerOpen(false);
        }
      });

      window.addEventListener('resize', () => {
        if (window.innerWidth >= 768) {
          setDrawerOpen(false);
        }
      });
    }

    // Efek bayangan navbar saat scroll
    const updateScrollState = () => {
      if (!navbar) return;
      navbar.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', updateScrollState, { passive: true });
    updateScrollState();

    // Sinkronisasi indikator menu aktif saat scroll
    function setActiveNav(sectionId) {
      desktopLinks.forEach((link) => {
        link.classList.toggle('active', link.dataset.section === sectionId);
      });
      document.querySelectorAll('.mobile-nav-link').forEach((link) => {
        link.classList.toggle('active', link.dataset.section === sectionId);
      });
    }

    if ('IntersectionObserver' in window && sections.length > 0) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveNav(entry.target.id);
            }
          });
        },
        {
          rootMargin: '-35% 0px -50% 0px',
          threshold: 0.01,
        }
      );

      sections.forEach((section) => {
        if (['beranda', 'karya-nyata', 'demo-peta', 'paket-promo'].includes(section.id)) {
          observer.observe(section);
        }
      });
    }
  }

  /* ======================== SMART LIVE-PREVIEW LOADER (5 KARYA NYATA) ======================== */
  function initLivePortfolioFrames() {
    const DESKTOP_WIDTH = 1280;
    const IFRAME_TIMEOUT_MS = 5000;
    const cards = document.querySelectorAll('.project-card');

    function setupCardPreview(card) {
      if (card.dataset.previewInitialized === 'true') return;
      card.dataset.previewInitialized = 'true';

      const viewport = card.querySelector('.preview-viewport');
      const stage = card.querySelector('.live-frame-stage');
      const iframe = card.querySelector('.live-desktop-iframe');
      const snapshotImg = card.querySelector('.live-snapshot-img');
      const statusText = card.querySelector('.status-text');
      const modeButtons = card.querySelectorAll('.preview-mode-btn');

      if (!viewport || !stage || !iframe || !snapshotImg) return;

      const liveUrl = viewport.dataset.liveUrl || iframe.dataset.src || '';
      const defaultMode = card.dataset.defaultMode === 'iframe' ? 'iframe' : 'snapshot';

      const screenshotChain = [
        `https://api.microlink.io/?url=${encodeURIComponent(liveUrl)}&screenshot=true&meta=false&embed=screenshot.url`,
        `https://s0.wp.com/mshots/v1/${encodeURIComponent(liveUrl)}?w=1280`,
        `https://image.thum.io/get/width/1280/crop/800/${liveUrl}`,
      ];

      let iframeTimeoutId = null;
      let snapshotTimeoutId = null;
      let currentMode = defaultMode;

      const applyStageScale = () => {
        const containerWidth = viewport.clientWidth;
        if (containerWidth <= 0) return;
        const ratio = containerWidth / DESKTOP_WIDTH;
        stage.style.transform = `scale(${ratio})`;
      };

      applyStageScale();
      if ('ResizeObserver' in window) {
        const resizeObserver = new ResizeObserver(applyStageScale);
        resizeObserver.observe(viewport);
      } else {
        window.addEventListener('resize', applyStageScale);
      }

      const setActiveModeButton = (mode) => {
        modeButtons.forEach((btn) => {
          btn.classList.toggle('active', btn.dataset.previewMode === mode);
        });
      };

      const finishLoading = (label) => {
        viewport.classList.add('is-loaded');
        if (statusText && label) {
          statusText.textContent = label;
        }
      };

      const loadSnapshotMode = () => {
        currentMode = 'snapshot';
        window.clearTimeout(iframeTimeoutId);
        window.clearTimeout(snapshotTimeoutId);
        setActiveModeButton('snapshot');

        stage.classList.add('hidden');
        snapshotImg.classList.remove('hidden');

        if (snapshotImg.dataset.loaded === 'true') {
          finishLoading('Tampilan Asli (Live Snapshot)');
          return;
        }

        viewport.classList.remove('is-loaded');
        if (statusText) statusText.textContent = 'Memuat tampilan asli...';

        let chainIndex = 0;
        const tryNextScreenshot = () => {
          if (chainIndex >= screenshotChain.length) {
            finishLoading('Klik "Buka Situs ↗" untuk lihat penuh');
            return;
          }
          snapshotImg.src = screenshotChain[chainIndex];
          chainIndex += 1;
        };

        snapshotImg.onload = () => {
          window.clearTimeout(snapshotTimeoutId);
          snapshotImg.dataset.loaded = 'true';
          if (currentMode === 'snapshot') {
            finishLoading('Tampilan Asli (Live Snapshot)');
          }
        };

        snapshotImg.onerror = () => {
          tryNextScreenshot();
        };

        // Matikan spinner otomatis jika seluruh server screenshot lambat agar tidak macet
        snapshotTimeoutId = window.setTimeout(() => {
          if (currentMode === 'snapshot' && !viewport.classList.contains('is-loaded')) {
            finishLoading('Tampilan Asli Siap');
          }
        }, 6500);

        tryNextScreenshot();
      };

      const loadIframeMode = () => {
        currentMode = 'iframe';
        window.clearTimeout(iframeTimeoutId);
        window.clearTimeout(snapshotTimeoutId);
        setActiveModeButton('iframe');

        snapshotImg.classList.add('hidden');
        stage.classList.remove('hidden');
        applyStageScale();

        if (iframe.dataset.loaded === 'true') {
          finishLoading('Live Interaktif (Klik & Scroll Aktif)');
          return;
        }

        viewport.classList.remove('is-loaded');
        if (statusText) statusText.textContent = 'Menghubungkan live iframe...';

        if (!iframe.getAttribute('src') && liveUrl) {
          iframe.setAttribute('src', liveUrl);
        }

        // Timeout Otomatis 5 Detik: jika iframe macet/diblokir X-Frame-Options, pindah ke screenshot live
        iframeTimeoutId = window.setTimeout(() => {
          if (currentMode === 'iframe' && iframe.dataset.loaded !== 'true') {
            loadSnapshotMode();
          }
        }, IFRAME_TIMEOUT_MS);

        iframe.onload = () => {
          window.clearTimeout(iframeTimeoutId);
          iframe.dataset.loaded = 'true';
          if (currentMode === 'iframe') {
            finishLoading('Live Interaktif (Klik & Scroll Aktif)');
          }
        };

        iframe.onerror = () => {
          window.clearTimeout(iframeTimeoutId);
          if (currentMode === 'iframe') {
            loadSnapshotMode();
          }
        };
      };

      modeButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const targetMode = btn.dataset.previewMode;
          if (targetMode === 'iframe') {
            loadIframeMode();
          } else {
            loadSnapshotMode();
          }
        });
      });

      if (defaultMode === 'iframe') {
        loadIframeMode();
      } else {
        loadSnapshotMode();
      }
    }

    // Gunakan IntersectionObserver agar preview hanya dimuat saat kartu masuk/mendekati layar
    if ('IntersectionObserver' in window) {
      const previewObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setupCardPreview(entry.target);
              observer.unobserve(entry.target);
            }
          });
        },
        {
          rootMargin: '180px 0px',
          threshold: 0.01,
        }
      );

      cards.forEach((card) => previewObserver.observe(card));
    } else {
      cards.forEach((card) => setupCardPreview(card));
    }
  }

  /* ======================== SINKRONISASI PILIHAN PAKET KE FORM ======================== */
  function scrollToOrderForm(packageName, noteText = '') {
    const formSection = document.getElementById('konsultasi');
    const packageSelect = document.getElementById('package-select');
    const notesField = document.getElementById('project-notes');
    const nameField = document.getElementById('client-name');

    if (packageSelect && packageName) {
      const matchingOption = Array.from(packageSelect.options).find(
        (opt) => opt.value === packageName
      );
      if (matchingOption) {
        packageSelect.value = packageName;
      }
    }

    if (notesField && noteText) {
      notesField.value = noteText;
    }

    if (formSection) {
      formSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    if (nameField) {
      setTimeout(() => {
        nameField.focus({ preventScroll: true });
      }, 500);
    }
  }

  function initOrderButtons() {
    // Tombol "Pesan Website Serupa" pada tiap kartu karya
    document.querySelectorAll('.btn-order-similar').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pkg = btn.dataset.package || '';
        const projectName = btn.dataset.projectName || 'proyek portofolio';
        const note = `Saya tertarik memesan website dengan konsep serupa seperti ${projectName}.`;
        scrollToOrderForm(pkg, note);
      });
    });

    // Tombol "Pilih Paket" pada kartu harga
    document.querySelectorAll('.btn-select-package').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pkg = btn.dataset.package || '';
        scrollToOrderForm(pkg);
      });
    });
  }

  /* ======================== PETA SATELIT INTERAKTIF (MULTI-LAYER GEO + HAVERSINE + ROUTE) ======================== */
  function initSatelliteMap() {
    const mapElement = document.getElementById('aceh-satellite-map');
    if (!mapElement || typeof L === 'undefined') return;

    const statusBadge = document.getElementById('gps-status-badge');
    const activeLabelEl = document.getElementById('active-location-label');
    const nearestListEl = document.getElementById('nearest-locations-list');
    const countBadge = document.getElementById('locations-count-badge');
    const btnSatellite = document.getElementById('btn-layer-satellite');
    const btnStreet = document.getElementById('btn-layer-street');
    const btnDark = document.getElementById('btn-layer-dark');
    const btnDetectLoc = document.getElementById('btn-detect-location');
    const simButtons = document.querySelectorAll('.sim-loc-btn[data-sim]');
    const filterButtons = document.querySelectorAll('.map-filter-chip[data-filter]');

    let currentCoords = { ...FALLBACK_COORDS };
    let isSimulationMode = false;
    let selectedLocationId = null;
    let activeFilter = 'all';
    let watchId = null;
    let routePolyline = null;

    const map = L.map('aceh-satellite-map', {
      center: [currentCoords.lat, currentCoords.lng],
      zoom: 12,
      zoomControl: true,
    });

    // 1. Satelit: Esri World Imagery + Overlay Label Jalan/Wilayah CartoDB Positron
    const esriSatellite = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Tiles &copy; Esri &mdash; World Imagery',
        maxZoom: 19,
      }
    );

    const cartoLabels = L.tileLayer(
      'https://{s}.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}{r}.png',
      {
        attribution: '&copy; CARTO',
        subdomains: 'abcd',
        maxZoom: 19,
      }
    );

    const satelliteLayerGroup = L.layerGroup([esriSatellite, cartoLabels]).addTo(map);

    // 2. Peta Jalan: OpenStreetMap
    const streetLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    });

    // 3. Dark Mode: CartoDB Dark Matter
    const darkLayer = L.tileLayer(
      'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
      {
        attribution: '&copy; CARTO',
        subdomains: 'abcd',
        maxZoom: 19,
      }
    );

    function setMapMode(mode) {
      [satelliteLayerGroup, streetLayer, darkLayer].forEach((layer) => {
        if (map.hasLayer(layer)) map.removeLayer(layer);
      });

      if (mode === 'satellite') satelliteLayerGroup.addTo(map);
      if (mode === 'street') streetLayer.addTo(map);
      if (mode === 'dark') darkLayer.addTo(map);

      const modeButtons = [
        { el: btnSatellite, key: 'satellite' },
        { el: btnStreet, key: 'street' },
        { el: btnDark, key: 'dark' },
      ];

      modeButtons.forEach(({ el, key }) => {
        if (!el) return;
        const active = key === mode;
        el.classList.toggle('active', active);
        el.setAttribute('aria-pressed', String(active));
      });
    }

    btnSatellite?.addEventListener('click', () => setMapMode('satellite'));
    btnStreet?.addEventListener('click', () => setMapMode('street'));
    btnDark?.addEventListener('click', () => setMapMode('dark'));

    // Marker Posisi Pengguna (Efek Pulse Merah-Emas)
    const userIcon = L.divIcon({
      className: 'user-radar-wrapper',
      html: '<div class="user-radar-marker"><span class="user-radar-pulse"></span><span class="user-radar-dot"></span></div>',
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });

    const userMarker = L.marker([currentCoords.lat, currentCoords.lng], {
      icon: userIcon,
      zIndexOffset: 1000,
    }).addTo(map);

    userMarker.bindPopup('<strong>Posisi Anda Saat Ini</strong><br/><span style="font-size:12px;">Titik acuan radar &amp; garis rute terdekat</span>');

    // Custom HTML/SVG Category Markers
    const markersById = {};

    function createPoiIcon(loc, isSelected = false) {
      const selectedClass = isSelected ? ' poi-selected' : '';
      return L.divIcon({
        className: 'poi-svg-wrapper',
        html: `<div class="poi-svg-marker poi-${loc.filterGroup}${selectedClass}" title="${escapeHtml(loc.name)}">${getCategorySvgIcon(loc.filterGroup)}</div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
        popupAnchor: [0, -16],
      });
    }

    ACEH_LOCATIONS.forEach((loc) => {
      const marker = L.marker([loc.lat, loc.lng], {
        icon: createPoiIcon(loc, false),
      }).addTo(map);
      markersById[loc.id] = marker;

      marker.on('click', () => {
        selectedLocationId = loc.id;
        renderNearestLocations();
      });
    });

    function updateRoutePolyline(targetLoc) {
      if (routePolyline) {
        map.removeLayer(routePolyline);
        routePolyline = null;
      }

      if (!targetLoc) return;

      routePolyline = L.polyline(
        [
          [currentCoords.lat, currentCoords.lng],
          [targetLoc.lat, targetLoc.lng],
        ],
        {
          color: '#D99B26',
          weight: 3.5,
          opacity: 0.92,
          dashArray: '8, 10',
          className: 'route-polyline-animated',
        }
      ).addTo(map);
    }

    function buildPopupHtml(loc, distanceKm) {
      const gmapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${loc.lat},${loc.lng}`;
      const times = estimateTravelTimes(distanceKm);
      return `
        <div style="min-width:220px; max-width:260px; font-family:Inter, sans-serif;">
          <div style="font-size:11px; font-weight:700; color:#D99B26; text-transform:uppercase; margin-bottom:2px;">
            ${escapeHtml(loc.category)}
          </div>
          <div style="font-size:14px; font-weight:800; color:#181512; margin-bottom:4px;">
            ${escapeHtml(loc.name)}
          </div>
          <div style="font-size:12px; color:#4A2E1B; font-weight:700; margin-bottom:4px;">
            📏 ${formatDistance(distanceKm)} • 🏍️ ${times.motor} • 🚗 ${times.mobil}
          </div>
          <p style="font-size:12px; color:#4b5563; line-height:1.45; margin:0 0 10px 0;">
            ${escapeHtml(loc.description)}
          </p>
          <a
            href="${gmapsUrl}"
            target="_blank"
            rel="noopener noreferrer"
            style="display:inline-flex; align-items:center; justify-content:center; width:100%; padding:7px 10px; border-radius:8px; background:#4A2E1B; color:#FFFFFF; font-size:12px; font-weight:700; text-decoration:none;"
          >
            Rute Google Maps ↗
          </a>
        </div>
      `;
    }

    function renderNearestLocations() {
      if (!nearestListEl) return;

      const allWithDistance = ACEH_LOCATIONS.map((loc) => ({
        ...loc,
        distanceKm: haversineDistanceKm(currentCoords.lat, currentCoords.lng, loc.lat, loc.lng),
      })).sort((a, b) => a.distanceKm - b.distanceKm);

      const filtered =
        activeFilter === 'all'
          ? allWithDistance
          : allWithDistance.filter((loc) => loc.filterGroup === activeFilter);

      if (countBadge) {
        countBadge.textContent = `${filtered.length} Titik`;
      }

      // Pilih target garis rute: destinasi yang diklik user, atau otomatis #1 Terdekat
      const routeTarget =
        filtered.find((loc) => loc.id === selectedLocationId) || filtered[0] || null;
      const activeTargetId = routeTarget ? routeTarget.id : null;

      // Sinkronkan visibility, ikon glow terpilih, dan popup setiap marker
      allWithDistance.forEach((loc) => {
        const marker = markersById[loc.id];
        if (!marker) return;

        const isVisible = activeFilter === 'all' || loc.filterGroup === activeFilter;
        if (isVisible) {
          if (!map.hasLayer(marker)) marker.addTo(map);
          marker.setIcon(createPoiIcon(loc, loc.id === activeTargetId));
          marker.bindPopup(buildPopupHtml(loc, loc.distanceKm));
        } else if (map.hasLayer(marker)) {
          map.removeLayer(marker);
        }
      });

      updateRoutePolyline(routeTarget);

      nearestListEl.innerHTML = '';

      filtered.forEach((loc, index) => {
        const gmapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${loc.lat},${loc.lng}`;
        const times = estimateTravelTimes(loc.distanceKm);
        const isSelected = loc.id === activeTargetId;
        const rankLabel = index === 0 ? '#1 Terdekat' : `#${index + 1}`;

        const card = document.createElement('div');
        card.className = `location-item-card ${isSelected ? 'active' : ''}`;
        card.dataset.locationId = loc.id;
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');

        card.innerHTML = `
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="text-[11px] font-extrabold px-2 py-0.5 rounded-full ${
                  index === 0 ? 'bg-espresso text-white' : 'bg-espresso/10 text-espresso'
                }">${rankLabel}</span>
                <span class="text-[11px] font-semibold text-ink/55 truncate">${escapeHtml(loc.category)}</span>
              </div>
              <h4 class="font-heading font-bold text-sm text-ink mt-1.5 truncate">
                ${escapeHtml(loc.name)}
              </h4>
            </div>
            <span class="shrink-0 px-2.5 py-1 rounded-full bg-white border border-espresso/15 text-espresso font-extrabold text-xs">
              ${formatDistance(loc.distanceKm)}
            </span>
          </div>
          <div class="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-ink/70">
            <span>🏍️ Motor ~${times.motor}</span>
            <span>•</span>
            <span>🚗 Mobil ~${times.mobil}</span>
          </div>
          <div class="mt-2.5 flex items-center justify-between gap-2 pt-2 border-t border-espresso/10">
            <span class="text-[11px] text-ink/60">Klik untuk rute &amp; fokus peta</span>
            <a
              href="${gmapsUrl}"
              target="_blank"
              rel="noopener noreferrer"
              class="gmaps-direct-link text-[11px] font-bold text-espresso hover:underline"
            >
              Rute Google Maps ↗
            </a>
          </div>
        `;

        card.querySelector('.gmaps-direct-link')?.addEventListener('click', (e) => {
          e.stopPropagation();
        });

        const focusOnLocation = () => {
          selectedLocationId = loc.id;
          renderNearestLocations();
          map.flyTo([loc.lat, loc.lng], 14, { duration: 1.0 });
          const marker = markersById[loc.id];
          if (marker) {
            marker.openPopup();
          }
        };

        card.addEventListener('click', focusOnLocation);
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            focusOnLocation();
          }
        });

        nearestListEl.appendChild(card);
      });
    }

    function updateUserPosition(lat, lng, label, shouldFly = false) {
      currentCoords = { lat, lng, label };
      userMarker.setLatLng([lat, lng]);

      if (activeLabelEl) {
        activeLabelEl.textContent = `${label} (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
      }

      if (shouldFly) {
        map.flyTo([lat, lng], 12, { duration: 1.0 });
      }

      renderNearestLocations();
    }

    function setActiveSimButton(activeKey) {
      simButtons.forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.sim === activeKey);
      });
    }

    // Filter kategori lokasi pada panel samping
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.filter || 'all';
        filterButtons.forEach((b) => b.classList.toggle('active', b === btn));
        renderNearestLocations();
      });
    });

    // Tombol Simulasi Lokasi (Banda Aceh, Sabang, Takengon)
    simButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.sim;
        const preset = SIMULATION_PRESETS[key];
        if (!preset) return;

        isSimulationMode = true;
        if (watchId !== null && 'geolocation' in navigator) {
          navigator.geolocation.clearWatch(watchId);
          watchId = null;
        }
        setActiveSimButton(key);
        if (statusBadge) {
          statusBadge.textContent = 'Mode Simulasi';
        }
        updateUserPosition(preset.lat, preset.lng, preset.label, true);
      });
    });

    async function fetchJsonWithTimeout(url, timeoutMs = 4500) {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), timeoutMs);
      try {
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.json();
      } finally {
        window.clearTimeout(timer);
      }
    }

    // Lapis 2: IP Geolocation Fallback (ipapi.co -> ipwho.is -> Banda Aceh)
    async function detectIpLocation(shouldFly = false) {
      if (isSimulationMode) return;

      try {
        const ipapiData = await fetchJsonWithTimeout('https://ipapi.co/json/');
        const lat = Number(ipapiData?.latitude);
        const lng = Number(ipapiData?.longitude);
        if (Number.isFinite(lat) && Number.isFinite(lng)) {
          const city = ipapiData.city || ipapiData.region || 'Kota Anda';
          if (statusBadge) statusBadge.textContent = `Terdeteksi via Jaringan (${city})`;
          setActiveSimButton('');
          updateUserPosition(lat, lng, `Jaringan: ${city}`, shouldFly);
          return;
        }
      } catch (_) {
        // Lanjut ke cadangan ipwho.is
      }

      try {
        const ipwhoData = await fetchJsonWithTimeout('https://ipwho.is/');
        const lat = Number(ipwhoData?.latitude);
        const lng = Number(ipwhoData?.longitude);
        if (ipwhoData?.success !== false && Number.isFinite(lat) && Number.isFinite(lng)) {
          const city = ipwhoData.city || ipwhoData.region || 'Kota Anda';
          if (statusBadge) statusBadge.textContent = `Terdeteksi via Jaringan (${city})`;
          setActiveSimButton('');
          updateUserPosition(lat, lng, `Jaringan: ${city}`, shouldFly);
          return;
        }
      } catch (_) {
        // Gunakan fallback Banda Aceh jika semua API diblokir/offline
      }

      if (statusBadge) statusBadge.textContent = 'Mode Simulasi (Banda Aceh)';
      setActiveSimButton('banda-aceh');
      updateUserPosition(FALLBACK_COORDS.lat, FALLBACK_COORDS.lng, FALLBACK_COORDS.label, false);
    }

    function startGpsWatcher() {
      if (!('geolocation' in navigator)) return;
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }

      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          if (isSimulationMode) return;
          const { latitude, longitude } = pos.coords;
          if (statusBadge) statusBadge.textContent = 'Terdeteksi via GPS';
          setActiveSimButton('');
          updateUserPosition(latitude, longitude, 'Lokasi GPS Anda', false);
        },
        () => {
          // Abaikan error minor watchPosition karena posisi awal sudah tertangani
        },
        {
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 60000,
        }
      );
    }

    // Lapis 1: Geolocation Cepat (Wi-Fi/Jaringan/GPS) -> Lapis 2: IP Fallback
    function detectUserLocationMultiLayer(shouldFly = false) {
      if (statusBadge) statusBadge.textContent = 'Mendeteksi lokasi...';

      if (!('geolocation' in navigator)) {
        detectIpLocation(shouldFly);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          if (isSimulationMode) return;
          const { latitude, longitude } = pos.coords;
          if (statusBadge) statusBadge.textContent = 'Terdeteksi via GPS';
          setActiveSimButton('');
          updateUserPosition(latitude, longitude, 'Lokasi GPS Anda', shouldFly);
          startGpsWatcher();
        },
        () => {
          if (isSimulationMode) return;
          detectIpLocation(shouldFly);
        },
        {
          enableHighAccuracy: false,
          timeout: 6000,
          maximumAge: 60000,
        }
      );
    }

    btnDetectLoc?.addEventListener('click', () => {
      isSimulationMode = false;
      detectUserLocationMultiLayer(true);
    });

    // Render instan agar UI cepat muncul, lalu jalankan deteksi multi-lapis otomatis
    renderNearestLocations();
    detectUserLocationMultiLayer(true);
  }

  /* ======================== COUNTDOWN PROMO TAHUN BARU 2027 ======================== */
  function initPromoCountdown() {
    const daysEl = document.getElementById('cd-days');
    const hoursEl = document.getElementById('cd-hours');
    const minutesEl = document.getElementById('cd-minutes');
    const secondsEl = document.getElementById('cd-seconds');

    if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

    // Target akhir periode Promo Tahun Baru 2027 (7 Januari 2027 23:59:59 WIB)
    let targetTimestamp = new Date('2027-01-07T23:59:59+07:00').getTime();

    // Jika tanggal saat ini sudah melewati target, gulirkan otomatis 7 hari ke depan agar promo mingguan tetap aktif
    if (Date.now() >= targetTimestamp) {
      targetTimestamp = Date.now() + 7 * 24 * 60 * 60 * 1000;
    }

    const pad = (val) => String(val).padStart(2, '0');

    function updateCountdown() {
      const diff = Math.max(0, targetTimestamp - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      daysEl.textContent = pad(days);
      hoursEl.textContent = pad(hours);
      minutesEl.textContent = pad(minutes);
      secondsEl.textContent = pad(seconds);
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);
  }

  /* ======================== TOMBOL NEGO & FORM WHATSAPP ======================== */
  function initOrderAndNegoActions() {
    const negoBtn = document.getElementById('btn-nego-whatsapp');
    const orderForm = document.getElementById('quick-order-form');
    const feedbackEl = document.getElementById('form-feedback');

    if (negoBtn) {
      negoBtn.addEventListener('click', () => {
        const message =
          'Halo Movin Studio! Saya mau tanya-tanya dan obrolin soal pembuatan website untuk usaha saya, sekalian mau nego budget yang pas di kantong. Bisa dibantu?';
        openWhatsApp(message);
      });
    }

    if (orderForm) {
      orderForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const name = document.getElementById('client-name')?.value.trim() || '';
        const business = document.getElementById('business-name')?.value.trim() || '';
        const pkg = document.getElementById('package-select')?.value.trim() || '';
        const notes = document.getElementById('project-notes')?.value.trim() || '';

        if (!name || !business) {
          if (feedbackEl) {
            feedbackEl.textContent = 'Mohon lengkapi Nama Lengkap dan Nama Usaha Anda terlebih dahulu ya.';
            feedbackEl.className =
              'text-sm font-semibold rounded-xl px-4 py-2.5 bg-rose-50 text-rose-700 border border-rose-200';
          }
          return;
        }

        const lines = [
          'Halo *MOVIN Studio*, saya ingin konsultasi pembuatan website:',
          '',
          `• *Nama:* ${name}`,
          `• *Nama Usaha / Instansi:* ${business}`,
          `• *Pilihan Paket:* ${pkg}`,
        ];

        if (notes) {
          lines.push(`• *Catatan Kebutuhan:* ${notes}`);
        }

        lines.push('', 'Mohon info langkah selanjutnya ya, terima kasih!');

        if (feedbackEl) {
          feedbackEl.textContent = 'Pesan berhasil dirangkai! Mengarahkan Anda ke WhatsApp MOVIN Studio...';
          feedbackEl.className =
            'text-sm font-semibold rounded-xl px-4 py-2.5 bg-emerald-50 text-emerald-700 border border-emerald-200';
        }

        openWhatsApp(lines.join('\n'));
      });
    }
  }

  /* ======================== INITIALIZATION ======================== */
  document.addEventListener('DOMContentLoaded', () => {
    const footerYear = document.getElementById('footer-year');
    if (footerYear) {
      footerYear.textContent = String(new Date().getFullYear());
    }

    initNavigation();
    initLivePortfolioFrames();
    initOrderButtons();
    initSatelliteMap();
    initPromoCountdown();
    initOrderAndNegoActions();
  });
})();
