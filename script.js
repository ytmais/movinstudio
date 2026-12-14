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
      icon: '🕌',
      lat: 5.5536,
      lng: 95.3171,
      description: 'Masjid bersejarah kebanggaan masyarakat Aceh dengan arsitektur megah dan payung elektrik di jantung Banda Aceh.',
    },
    {
      id: 'museum-tsunami',
      name: 'Museum Tsunami Aceh',
      category: 'Edukasi & Sejarah',
      icon: '🏛️',
      lat: 5.5476,
      lng: 95.3147,
      description: 'Monumen edukatif karya Ridwan Kamil untuk mengenang tragedi 2004 sekaligus pusat simulasi mitigasi bencana.',
    },
    {
      id: 'kopi-solong',
      name: 'Kopi Solong Ulee Kareng',
      category: 'Kuliner & UMKM Legendaris',
      icon: '☕',
      lat: 5.5453,
      lng: 95.3596,
      description: 'Warung kopi legendaris sejak 1974 yang menyajikan racikan kopi robusta khas Ulee Kareng dan kue tradisional Aceh.',
    },
    {
      id: 'ulee-lheue',
      name: 'Pelabuhan Ulee Lheue',
      category: 'Armada & Penyeberangan',
      icon: '⛴️',
      lat: 5.5579,
      lng: 95.2856,
      description: 'Pelabuhan utama penyeberangan kapal cepat & ferry menuju Pulau Weh (Sabang) dengan panorama senja menawan.',
    },
    {
      id: 'pantai-lampuuk',
      name: 'Pantai Lampuuk',
      category: 'Wisata Bahari',
      icon: '🏖️',
      lat: 5.4859,
      lng: 95.2287,
      description: 'Pantai pasir putih membentang luas di Aceh Besar dengan ombak berselancar dan deretan kuliner ikan bakar tepi laut.',
    },
    {
      id: 'bandara-sim',
      name: 'Bandara Sultan Iskandar Muda',
      category: 'Transportasi Udara',
      icon: '✈️',
      lat: 5.5235,
      lng: 95.4204,
      description: 'Gerbang udara internasional Aceh di Blang Bintang dengan akses cepat menuju pusat kota Banda Aceh.',
    },
    {
      id: 'pantai-iboih',
      name: 'Pantai Iboih Sabang',
      category: 'Wisata Snorkeling',
      icon: '🤿',
      lat: 5.8698,
      lng: 95.2588,
      description: 'Destinasi bahari jernih di Pulau Weh, pintu gerbang menuju taman laut Pulau Rubiah yang kaya terumbu karang.',
    },
    {
      id: 'laut-tawar',
      name: 'Danau Laut Tawar Takengon',
      category: 'Wisata Dataran Tinggi',
      icon: '⛰️',
      lat: 4.6134,
      lng: 96.8855,
      description: 'Danau luas berhawa sejuk di Tanah Gayo yang dikelilingi perbukitan hijau dan sentra kopi arabika kelas dunia.',
    },
  ];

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

  /* ======================== GALERI KARYA NYATA (LIVE SCALED DESKTOP PREVIEW) ======================== */
  function initLivePortfolioFrames() {
    const DESKTOP_WIDTH = 1280;
    const cards = document.querySelectorAll('.project-card');

    cards.forEach((card) => {
      const viewport = card.querySelector('.preview-viewport');
      const stage = card.querySelector('.live-frame-stage');
      const iframe = card.querySelector('.live-desktop-iframe');
      const snapshotImg = card.querySelector('.live-snapshot-img');
      const interactBtn = card.querySelector('.btn-toggle-interact');
      const statusText = card.querySelector('.status-text');

      if (!viewport || !stage || !iframe) return;

      const liveUrl = viewport.dataset.liveUrl || iframe.getAttribute('src') || '';
      let fallbackActivated = false;

      // Hitung rasio skala desktop 1280x800 terhadap lebar container agar utuh di laptop & HP
      const applyStageScale = () => {
        const containerWidth = viewport.clientWidth;
        if (containerWidth <= 0) return;
        const ratio = containerWidth / DESKTOP_WIDTH;
        stage.style.transform = `scale(${ratio})`;
      };

      applyStageScale();

      if ('ResizeObserver' in window) {
        const resizeObserver = new ResizeObserver(() => {
          applyStageScale();
        });
        resizeObserver.observe(viewport);
      } else {
        window.addEventListener('resize', applyStageScale);
      }

      // Fallback otomatis ke live screenshot mShots jika iframe diblokir / gagal dimuat
      const activateSnapshotFallback = () => {
        if (fallbackActivated || !snapshotImg || !liveUrl) return;
        fallbackActivated = true;

        snapshotImg.src = `https://s0.wp.com/mshots/v1/${encodeURIComponent(liveUrl)}?w=1280`;
        snapshotImg.onload = () => {
          viewport.classList.add('is-loaded');
        };
        snapshotImg.onerror = () => {
          viewport.classList.add('is-loaded');
        };

        iframe.classList.add('hidden');
        snapshotImg.classList.remove('hidden');
        viewport.classList.add('is-loaded');

        if (statusText) {
          statusText.textContent = 'Live Snapshot (1280×800)';
        }
      };

      const loadTimeoutId = window.setTimeout(() => {
        if (!viewport.classList.contains('is-loaded')) {
          activateSnapshotFallback();
        }
      }, 9000);

      iframe.addEventListener('load', () => {
        window.clearTimeout(loadTimeoutId);
        viewport.classList.add('is-loaded');
      });

      iframe.addEventListener('error', () => {
        window.clearTimeout(loadTimeoutId);
        activateSnapshotFallback();
      });

      // Toggle interaksi klik/scroll di dalam iframe
      if (interactBtn) {
        interactBtn.addEventListener('click', () => {
          const isInteractive = viewport.classList.toggle('is-interactive');
          interactBtn.classList.toggle('is-active', isInteractive);
          interactBtn.setAttribute('aria-pressed', String(isInteractive));
          interactBtn.textContent = isInteractive
            ? '🔒 Kunci Scroll Halaman'
            : '🖱️ Aktifkan Klik/Scroll';
        });
      }
    });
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

  /* ======================== PETA SATELIT INTERAKTIF (LEAFLET + HAVERSINE) ======================== */
  function initSatelliteMap() {
    const mapElement = document.getElementById('aceh-satellite-map');
    if (!mapElement || typeof L === 'undefined') return;

    const statusBadge = document.getElementById('gps-status-badge');
    const activeLabelEl = document.getElementById('active-location-label');
    const nearestListEl = document.getElementById('nearest-locations-list');
    const btnSatellite = document.getElementById('btn-layer-satellite');
    const btnStreet = document.getElementById('btn-layer-street');
    const simButtons = document.querySelectorAll('.sim-loc-btn[data-sim]');
    const btnUseGps = document.getElementById('btn-use-gps');

    let currentCoords = { ...FALLBACK_COORDS };
    let isSimulationMode = false;
    let selectedLocationId = null;
    let watchId = null;

    // Inisialisasi Leaflet Map
    const map = L.map('aceh-satellite-map', {
      center: [currentCoords.lat, currentCoords.lng],
      zoom: 13,
      zoomControl: true,
    });

    // Layer Satelit Default: Esri World Imagery + Overlay Label CartoDB Positron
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

    // Layer Peta Jalan (OpenStreetMap)
    const streetLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    });

    // Switch Mode Satelit vs Mode Peta Jalan
    function setMapMode(mode) {
      if (mode === 'satellite') {
        if (map.hasLayer(streetLayer)) map.removeLayer(streetLayer);
        if (!map.hasLayer(satelliteLayerGroup)) satelliteLayerGroup.addTo(map);
        btnSatellite?.classList.add('active');
        btnSatellite?.setAttribute('aria-pressed', 'true');
        btnStreet?.classList.remove('active');
        btnStreet?.setAttribute('aria-pressed', 'false');
      } else {
        if (map.hasLayer(satelliteLayerGroup)) map.removeLayer(satelliteLayerGroup);
        if (!map.hasLayer(streetLayer)) streetLayer.addTo(map);
        btnStreet?.classList.add('active');
        btnStreet?.setAttribute('aria-pressed', 'true');
        btnSatellite?.classList.remove('active');
        btnSatellite?.setAttribute('aria-pressed', 'false');
      }
    }

    btnSatellite?.addEventListener('click', () => setMapMode('satellite'));
    btnStreet?.addEventListener('click', () => setMapMode('street'));

    // Marker Posisi Pengguna (Pulsing Radar Pin)
    const userIcon = L.divIcon({
      className: 'user-radar-wrapper',
      html: '<div class="user-radar-marker"><span class="user-radar-pulse"></span><span class="user-radar-dot"></span></div>',
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });

    const userMarker = L.marker([currentCoords.lat, currentCoords.lng], {
      icon: userIcon,
      zIndexOffset: 1000,
    }).addTo(map);

    userMarker.bindPopup('<strong>Posisi Radar Anda</strong><br/><span style="font-size:12px;">Titik acuan perhitungan jarak terdekat</span>');

    // Marker Lokasi Wisata / UMKM / Transportasi
    const markersById = {};

    ACEH_LOCATIONS.forEach((loc) => {
      const poiIcon = L.divIcon({
        className: 'poi-pin-wrapper',
        html: `<div class="poi-pin-badge" title="${escapeHtml(loc.name)}">${loc.icon}</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -14],
      });

      const marker = L.marker([loc.lat, loc.lng], { icon: poiIcon }).addTo(map);
      markersById[loc.id] = marker;

      marker.on('click', () => {
        selectedLocationId = loc.id;
        highlightLocationCard(loc.id);
      });
    });

    function buildPopupHtml(loc, distanceKm) {
      const gmapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${loc.lat},${loc.lng}`;
      return `
        <div style="min-width:210px; max-width:250px; font-family:Inter, sans-serif;">
          <div style="font-size:11px; font-weight:700; color:#D99B26; text-transform:uppercase; margin-bottom:2px;">
            ${escapeHtml(loc.category)}
          </div>
          <div style="font-size:14px; font-weight:800; color:#181512; margin-bottom:4px;">
            ${loc.icon} ${escapeHtml(loc.name)}
          </div>
          <div style="font-size:12px; color:#4A2E1B; font-weight:700; margin-bottom:6px;">
            📏 Berjarak ${formatDistance(distanceKm)} dari radar Anda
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
            🧭 Rute Google Maps ↗
          </a>
        </div>
      `;
    }

    function highlightLocationCard(locId) {
      if (!nearestListEl) return;
      nearestListEl.querySelectorAll('.location-item-card').forEach((card) => {
        card.classList.toggle('active', card.dataset.locationId === locId);
      });
    }

    function renderNearestLocations() {
      if (!nearestListEl) return;

      const sorted = ACEH_LOCATIONS.map((loc) => ({
        ...loc,
        distanceKm: haversineDistanceKm(currentCoords.lat, currentCoords.lng, loc.lat, loc.lng),
      })).sort((a, b) => a.distanceKm - b.distanceKm);

      nearestListEl.innerHTML = '';

      sorted.forEach((loc, index) => {
        // Sinkronkan konten popup dengan jarak terbaru
        const marker = markersById[loc.id];
        if (marker) {
          marker.bindPopup(buildPopupHtml(loc, loc.distanceKm));
        }

        const gmapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${loc.lat},${loc.lng}`;
        const card = document.createElement('div');
        card.className = `location-item-card ${selectedLocationId === loc.id ? 'active' : ''}`;
        card.dataset.locationId = loc.id;
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');

        card.innerHTML = `
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="text-xs font-extrabold px-1.5 py-0.5 rounded bg-espresso/10 text-espresso">#${index + 1}</span>
                <span class="text-[11px] font-semibold text-ink/55 truncate">${escapeHtml(loc.category)}</span>
              </div>
              <h4 class="font-heading font-bold text-sm text-ink mt-1 truncate">
                ${loc.icon} ${escapeHtml(loc.name)}
              </h4>
            </div>
            <span class="shrink-0 px-2.5 py-1 rounded-full bg-white border border-espresso/15 text-espresso font-extrabold text-xs">
              ${formatDistance(loc.distanceKm)}
            </span>
          </div>
          <div class="mt-2.5 flex items-center justify-between gap-2">
            <span class="text-[11px] text-ink/60">Klik untuk fokus peta</span>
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

        // Hindari memicu flyTo ganda saat klik langsung tombol Rute Google Maps
        card.querySelector('.gmaps-direct-link')?.addEventListener('click', (e) => {
          e.stopPropagation();
        });

        const focusOnLocation = () => {
          selectedLocationId = loc.id;
          highlightLocationCard(loc.id);
          map.flyTo([loc.lat, loc.lng], 15, { duration: 1.0 });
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
        map.flyTo([lat, lng], 13, { duration: 1.0 });
      }

      renderNearestLocations();
    }

    // Tombol Simulasi Lokasi (Banda Aceh, Sabang, Takengon)
    function setActiveSimButton(activeKey) {
      simButtons.forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.sim === activeKey);
      });
      btnUseGps?.classList.remove('active');
    }

    simButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.sim;
        const preset = SIMULATION_PRESETS[key];
        if (!preset) return;

        isSimulationMode = true;
        setActiveSimButton(key);
        if (statusBadge) {
          statusBadge.textContent = preset.label;
        }
        updateUserPosition(preset.lat, preset.lng, preset.label, true);
      });
    });

    // Pelacakan Real-Time GPS (navigator.geolocation.watchPosition)
    function startGpsWatch(flyOnLock = false) {
      if (!('geolocation' in navigator)) {
        if (statusBadge) statusBadge.textContent = 'Fallback: Banda Aceh';
        return;
      }

      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }

      let hasFlewOnce = !flyOnLock;

      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          if (isSimulationMode) return;
          const { latitude, longitude } = pos.coords;
          if (statusBadge) {
            statusBadge.textContent = 'GPS Real-Time Aktif';
          }
          setActiveSimButton('');
          btnUseGps?.classList.add('active');
          updateUserPosition(latitude, longitude, 'Lokasi GPS Anda', !hasFlewOnce);
          hasFlewOnce = true;
        },
        () => {
          if (isSimulationMode) return;
          if (statusBadge) {
            statusBadge.textContent = 'Default: Banda Aceh';
          }
          setActiveSimButton('banda-aceh');
          updateUserPosition(FALLBACK_COORDS.lat, FALLBACK_COORDS.lng, FALLBACK_COORDS.label, false);
        },
        {
          enableHighAccuracy: true,
          timeout: 8000,
          maximumAge: 15000,
        }
      );
    }

    btnUseGps?.addEventListener('click', () => {
      isSimulationMode = false;
      if (statusBadge) statusBadge.textContent = 'Mencari GPS...';
      startGpsWatch(true);
    });

    // Render awal langsung menggunakan fallback Banda Aceh agar UI tampil instan
    renderNearestLocations();
    startGpsWatch(false);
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
