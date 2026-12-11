// Wait for DOM content to load
document.addEventListener('DOMContentLoaded', () => {
  
  // 1. Intersection Observer for Smooth Scroll-Up Animations
  const revealElements = document.querySelectorAll('.scroll-reveal');

  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.12
  };

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
      }
    });
  }, observerOptions);

  revealElements.forEach(el => revealObserver.observe(el));

  // 2. Audio Player (music1.mp3 in assets) with Auto-Pause on Tab Leave & Auto-Resume on Return
  const musicBtn = document.getElementById('musicBtn');
  const bgMusic = document.getElementById('bgMusic');
  let isPlaying = false;
  let wasPlayingBeforeLeave = false;

  function forcePlayAudio() {
    if (!bgMusic) return;

    bgMusic.muted = false;
    const playPromise = bgMusic.play();
    
    if (playPromise !== undefined) {
      playPromise.then(() => {
        isPlaying = true;
        if (musicBtn) {
          musicBtn.classList.add('playing');
          musicBtn.innerHTML = '🔊';
        }
      }).catch(err => {
        console.warn("Audio play blocked by browser policy:", err);
      });
    }
  }

  function pauseAudio() {
    if (bgMusic && isPlaying) {
      bgMusic.pause();
      isPlaying = false;
      if (musicBtn) {
        musicBtn.classList.remove('playing');
        musicBtn.innerHTML = '🎵';
      }
    }
  }

  if (musicBtn) {
    musicBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isPlaying) {
        wasPlayingBeforeLeave = false;
        pauseAudio();
      } else {
        forcePlayAudio();
      }
    });
  }

  // Page Visibility API: Auto Pause when switching tabs/apps, Auto Resume on return
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (isPlaying) {
        wasPlayingBeforeLeave = true;
        pauseAudio();
      }
    } else {
      if (wasPlayingBeforeLeave) {
        wasPlayingBeforeLeave = false;
        forcePlayAudio();
      }
    }
  });

  window.addEventListener('blur', () => {
    if (isPlaying) {
      wasPlayingBeforeLeave = true;
      pauseAudio();
    }
  });

  window.addEventListener('focus', () => {
    if (wasPlayingBeforeLeave) {
      wasPlayingBeforeLeave = false;
      forcePlayAudio();
    }
  });

  // 3. Zero-Blink Pre-Mounted Opening Sequence: Cover -> Video (openvd.mp4) + Music -> Fade to Site
  const introCoverOverlay = document.getElementById('introCoverOverlay');
  const videoIntroOverlay = document.getElementById('videoIntroOverlay');
  const introVideo = document.getElementById('introVideo');
  let sequenceStarted = false;

  function finishIntroSequence() {
    if (videoIntroOverlay) {
      videoIntroOverlay.style.opacity = '0';
      setTimeout(() => {
        videoIntroOverlay.style.display = 'none';
      }, 800);
    }
  }

  function startOpeningSequence(e) {
    if (sequenceStarted) return;
    sequenceStarted = true;

    // 1. Play background music synchronously on direct user touch gesture!
    forcePlayAudio();

    // 2. Hide cover overlay instantly
    if (introCoverOverlay) {
      introCoverOverlay.style.display = 'none';
    }

    // 3. Play openvd.mp4 video instantly without blink
    if (introVideo) {
      introVideo.play().catch(err => {
        console.warn("Video play error, skipping to site", err);
        finishIntroSequence();
      });
    } else {
      finishIntroSequence();
    }
  }

  // Attach touchstart, pointerdown, AND click handlers for instant mobile touch response!
  if (introCoverOverlay) {
    introCoverOverlay.addEventListener('touchstart', startOpeningSequence, { passive: false, once: true });
    introCoverOverlay.addEventListener('pointerdown', startOpeningSequence, { passive: false, once: true });
    introCoverOverlay.addEventListener('click', startOpeningSequence, { once: true });
  }

  // Global Fallback: Ensure any first touch anywhere on the page plays audio if blocked by browser autoplay
  const globalAudioUnlocker = () => {
    if (!isPlaying && bgMusic) {
      forcePlayAudio();
    }
    document.removeEventListener('touchstart', globalAudioUnlocker);
    document.removeEventListener('click', globalAudioUnlocker);
  };
  document.addEventListener('touchstart', globalAudioUnlocker, { passive: true, once: true });
  document.addEventListener('click', globalAudioUnlocker, { once: true });

  // When opening video finishes, fade out video and show site
  if (introVideo) {
    introVideo.addEventListener('ended', finishIntroSequence);
  }

  // 4. Scroll-Driven Couple Join Animation (cp1.png from Left border & cp2.png from Right border meeting with 0 space)
  const coupleJoinSection = document.getElementById('coupleJoinSection');
  const cp1Img = document.getElementById('cp1Img');
  const cp2Img = document.getElementById('cp2Img');

  function updateCoupleJoinAnimation() {
    if (!coupleJoinSection || !cp1Img || !cp2Img) return;

    const rect = coupleJoinSection.getBoundingClientRect();
    const windowHeight = window.innerHeight;

    // Calculate progress as section moves into screen viewport
    const startPoint = windowHeight * 0.95;
    const endPoint = windowHeight * 0.35;
    
    let progress = (startPoint - rect.top) / (startPoint - endPoint);
    progress = Math.max(0, Math.min(1, progress)); // Clamp between 0 and 1

    // Max offset when at borders (e.g. 150px separation)
    const maxOffset = 150; 
    const currentOffset = maxOffset * (1 - progress);

    // cp1 moves from left (-100% - currentOffset) to (-100%)
    cp1Img.style.transform = `translate(calc(-100% - ${currentOffset}px), -50%)`;
    
    // cp2 moves from right (0% + currentOffset) to (0%)
    cp2Img.style.transform = `translate(calc(0% + ${currentOffset}px), -50%)`;
  }

  window.addEventListener('scroll', updateCoupleJoinAnimation, { passive: true });
  window.addEventListener('resize', updateCoupleJoinAnimation, { passive: true });
  updateCoupleJoinAnimation();

  // 5. Scroll-Driven Car Animation (Drives LEFT TO RIGHT across track above Add to Calendar button)
  const carTrack = document.getElementById('carAnimationTrack');
  const carImg = document.getElementById('scrollingCarImg');

  function updateCarScrollAnimation() {
    if (!carTrack || !carImg) return;

    const rect = carTrack.getBoundingClientRect();
    const windowHeight = window.innerHeight;

    // Calculate scroll progress when calendar track passes through viewport
    const totalDistance = windowHeight + rect.height;
    const currentPos = windowHeight - rect.top;

    let progress = currentPos / totalDistance;

    if (progress >= 0.05 && progress <= 0.95) {
      // Map progress to X coordinate driving LEFT TO RIGHT across track width
      const trackWidth = carTrack.clientWidth || 360;
      const carWidth = carImg.clientWidth || 115;
      
      const startX = -carWidth - 15;   // Off-screen left
      const endX = trackWidth + 15;    // Off-screen right
      
      const currentX = startX + (endX - startX) * ((progress - 0.05) / 0.9);

      carImg.style.transform = `translate(${currentX}px, -50%)`;
      carImg.style.opacity = '1';
    } else {
      carImg.style.opacity = '0';
    }
  }

  window.addEventListener('scroll', updateCarScrollAnimation, { passive: true });
  window.addEventListener('resize', updateCarScrollAnimation, { passive: true });
  updateCarScrollAnimation();

  // 6. Confetti Trigger on Name Tap
  const namesContainer = document.getElementById('namesContainer');
  if (namesContainer) {
    namesContainer.addEventListener('click', () => {
      if (window.confetti) {
        window.confetti({
          particleCount: 75,
          spread: 60,
          origin: { y: 0.75 },
          colors: ['#4E2A3A', '#B98389', '#8D6373', '#D9B2B5', '#F5ECE9']
        });
      }
    });
  }

  // 7. Scroll Hint Click to Scroll Down
  const scrollHint = document.getElementById('scrollHint');
  if (scrollHint) {
    scrollHint.addEventListener('click', () => {
      window.scrollTo({
        top: window.innerHeight * 0.85,
        behavior: 'smooth'
      });
    });
  }

  // 8. Add to Calendar Button Handler (.ics event generator & Google Calendar option)
  const addToCalendarBtn = document.getElementById('addToCalendarBtn');
  if (addToCalendarBtn) {
    addToCalendarBtn.addEventListener('click', () => {
      const eventTitle = "Wedding Invitation — Naseem & Fidha Nasnin | Salma & Sayis";
      const eventDetails = "Wedding Invitation for Naseem & Fidha Nasnin and Salma & Sayis. Nikkah at 11:30 AM, Function 12:00 PM – 4:00 PM on Wednesday, 30th December 2026 at VVK Convention Centre, Panthavoor.";
      const eventLocation = "VVK Convention Centre, Panthavoor";
      const startDate = "20261230T060000Z";
      const endDate = "20261230T103000Z";

      const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(eventTitle)}&dates=${startDate}/${endDate}&details=${encodeURIComponent(eventDetails)}&location=${encodeURIComponent(eventLocation)}`;

      const icsData = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Digital Wedding Invitation//EN",
        "BEGIN:VEVENT",
        "SUMMARY:" + eventTitle,
        "DESCRIPTION:" + eventDetails,
        "LOCATION:" + eventLocation,
        "DTSTART:" + startDate,
        "DTEND:" + endDate,
        "END:VEVENT",
        "END:VCALENDAR"
      ].join("\r\n");

      if (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) {
        const blob = new Blob([icsData], { type: 'text/calendar;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = window.URL.createObjectURL(blob);
        link.setAttribute('download', 'naseem-fidha-sayis-salma-wedding.ics');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        window.open(googleCalendarUrl, '_blank');
      }
    });
  }

  // 9. Live Real-Time Countdown Timer to Nikkah Date (Dec 30, 2026)
  const targetDate = new Date('December 30, 2026 11:30:00').getTime();

  function updateCountdown() {
    const now = new Date().getTime();
    const distance = targetDate - now;

    if (distance > 0) {
      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      const elDays = document.getElementById('cdDays');
      const elHours = document.getElementById('cdHours');
      const elMins = document.getElementById('cdMinutes');
      const elSecs = document.getElementById('cdSeconds');

      if (elDays) elDays.textContent = String(days).padStart(2, '0');
      if (elHours) elHours.textContent = String(hours).padStart(2, '0');
      if (elMins) elMins.textContent = String(minutes).padStart(2, '0');
      if (elSecs) elSecs.textContent = String(seconds).padStart(2, '0');
    }
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // ==========================================
  // 10. REALTIME BLESSINGS WALL (FIREBASE INTEGRATION & LOCAL FALLBACK)
  // ==========================================

  // Live Firebase Configuration for Realtime Sync Across All Devices
  const firebaseConfig = {
    apiKey: "AIzaSyDg5lt2SYFRiwfp5zeOjIrj7F70YFfRByM",
    authDomain: "farzana-hus.firebaseapp.com",
    databaseURL: "https://farzana-hus-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "farzana-hus",
    storageBucket: "farzana-hus.firebasestorage.app",
    messagingSenderId: "41028495813",
    appId: "1:41028495813:web:b211c21f2086fb05e243ac"
  };

  let db = null;
  let isFirebaseConfigured = false;

  // Initialize Firebase Realtime Database if credentials are set
  if (
    typeof firebase !== 'undefined' &&
    firebaseConfig.apiKey &&
    firebaseConfig.apiKey !== "YOUR_API_KEY"
  ) {
    try {
      if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
      }
      db = firebase.database();
      isFirebaseConfigured = true;
      console.log("✅ Firebase Realtime Database Connected!");
    } catch (e) {
      console.warn("Firebase Init Error:", e);
    }
  }

  const defaultBlessings = [
    {
      id: "blessing_1",
      name: "Shaikh & Family",
      message: "May Allah bless this beautiful union with endless love, peace, and togetherness. Aameen! ❤️",
      likes: 12,
      timestamp: Date.now() - 18000000
    },
    {
      id: "blessing_2",
      name: "Relatives & Friends",
      message: "Wishing Ansar & Fazila a lifetime of happiness, understanding, and prosperity! 🌸",
      likes: 9,
      timestamp: Date.now() - 43200000
    },
    {
      id: "blessing_3",
      name: "Ambur Friends",
      message: "Congratulations to the lovely couple! May your journey ahead be filled with joy and laughter. ✨",
      likes: 15,
      timestamp: Date.now() - 86400000
    }
  ];

  const blessingForm = document.getElementById('blessingForm');
  const guestNameInput = document.getElementById('guestName');
  const guestMessageInput = document.getElementById('guestMessage');
  const blessingsCarousel = document.getElementById('blessingsCarousel');
  const blessingToast = document.getElementById('blessingToast');

  // Track liked items in session storage
  const likedBlessings = new Set(JSON.parse(sessionStorage.getItem('likedBlessings') || '[]'));

  function saveLikedBlessings() {
    sessionStorage.setItem('likedBlessings', JSON.stringify(Array.from(likedBlessings)));
  }

  function formatTimeAgo(ts) {
    if (!ts) return "Just now";
    const diffMs = Date.now() - ts;
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  }

  function getLocalBlessings() {
    const stored = localStorage.getItem('leora_blessings');
    if (stored) {
      try { return JSON.parse(stored); } catch(e) {}
    }
    localStorage.setItem('leora_blessings', JSON.stringify(defaultBlessings));
    return defaultBlessings;
  }

  function saveLocalBlessings(list) {
    localStorage.setItem('leora_blessings', JSON.stringify(list));
  }

  function renderBlessingsCardList(blessingsArr) {
    if (!blessingsCarousel) return;

    if (!blessingsArr || blessingsArr.length === 0) {
      blessingsCarousel.innerHTML = `
        <div class="blessing-card" style="flex: 1; text-align: center; justify-content: center; padding: 24px;">
          <p style="font-family: var(--font-serif); color: var(--color-dusty-rose); font-style: italic;">
            Be the first to leave a warm blessing for Ansar & Fazila! ✨
          </p>
        </div>
      `;
      return;
    }

    const sorted = [...blessingsArr].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

    blessingsCarousel.innerHTML = sorted.map(b => {
      const initial = (b.name || 'G').trim().charAt(0).toUpperCase();
      const isLiked = likedBlessings.has(b.id);
      const heartSymbol = isLiked ? '❤️' : '🤍';
      
      return `
        <div class="blessing-card" data-id="${b.id}">
          <button class="delete-blessing-btn" data-id="${b.id}" title="Delete Blessing">🗑️</button>
          <div class="blessing-card-header">
            <div class="sender-avatar">${initial}</div>
            <div class="sender-meta">
              <span class="sender-name">${escapeHtml(b.name)}</span>
              <span class="blessing-time">${formatTimeAgo(b.timestamp)}</span>
            </div>
          </div>
          <div class="blessing-card-body">
            "${escapeHtml(b.message)}"
          </div>
          <div class="blessing-card-footer">
            <button class="like-btn ${isLiked ? 'liked' : ''}" data-id="${b.id}">
              <span class="heart-icon-like">${heartSymbol}</span>
              <span class="like-count">${b.likes || 0}</span>
            </button>
          </div>
        </div>
      `;
    }).join('');

    const likeButtons = blessingsCarousel.querySelectorAll('.like-btn');
    likeButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        handleLikeClick(id, btn);
      });
    });

    const deleteButtons = blessingsCarousel.querySelectorAll('.delete-blessing-btn');
    deleteButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        const cardEl = btn.closest('.blessing-card');
        handleDeleteClick(id, cardEl);
      });
    });
  }

  function handleDeleteClick(id, cardEl) {
    if (!id) return;

    if (cardEl) {
      cardEl.style.transition = 'all 0.3s ease';
      cardEl.style.opacity = '0';
      cardEl.style.transform = 'scale(0.8)';
    }

    setTimeout(() => {
      fetch(`${firebaseConfig.databaseURL}/blessings/${id}.json`, {
        method: 'DELETE'
      }).catch(err => console.warn("Delete REST error:", err));

      if (isFirebaseConfigured && db) {
        db.ref(`blessings/${id}`).remove().catch(e => console.warn("Delete SDK error:", e));
      } else {
        let list = getLocalBlessings();
        list = list.filter(b => b.id !== id);
        saveLocalBlessings(list);
        renderBlessingsCardList(list);
      }
    }, 250);
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function handleLikeClick(id, btnEl) {
    if (!id) return;

    const isAlreadyLiked = likedBlessings.has(id);
    const countEl = btnEl.querySelector('.like-count');
    const heartEl = btnEl.querySelector('.heart-icon-like');

    let currentLikes = parseInt(countEl ? countEl.textContent : '0', 10);
    let newLikes = isAlreadyLiked ? Math.max(0, currentLikes - 1) : currentLikes + 1;

    if (isAlreadyLiked) {
      likedBlessings.delete(id);
      btnEl.classList.remove('liked');
      if (heartEl) heartEl.textContent = '🤍';
    } else {
      likedBlessings.add(id);
      btnEl.classList.add('liked');
      if (heartEl) heartEl.textContent = '❤️';
      
      if (typeof confetti === 'function') {
        confetti({
          particleCount: 15,
          spread: 40,
          origin: { y: 0.8 },
          colors: ['#C5A059', '#5C7897', '#F2E6CE']
        });
      }
    }
    saveLikedBlessings();
    if (countEl) countEl.textContent = newLikes;

    // Direct REST API Update + SDK Transaction for 100% Mobile Reliability
    fetch(`${firebaseConfig.databaseURL}/blessings/${id}/likes.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newLikes)
    }).catch(() => {});

    if (isFirebaseConfigured && db) {
      db.ref(`blessings/${id}/likes`).transaction(likes => {
        return isAlreadyLiked ? Math.max(0, (likes || 1) - 1) : (likes || 0) + 1;
      });
    }
  }

  function initBlessingsSync() {
    if (isFirebaseConfigured && db) {
      db.ref('blessings').on('value', snapshot => {
        const data = snapshot.val();
        const list = [];

        if (data) {
          Object.keys(data).forEach(key => {
            list.push({ id: key, ...data[key] });
          });
        }

        renderBlessingsCardList(list);
      }, error => {
        console.error("⚠️ Firebase Database Read Error:", error);
        showToast("Unable to sync live blessings. Please check Firebase rules!");
        renderBlessingsCardList(getLocalBlessings());
      });
    } else {
      renderBlessingsCardList(getLocalBlessings());
    }
  }

  if (blessingForm) {
    blessingForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = (guestNameInput.value || '').trim();
      const message = (guestMessageInput.value || '').trim();

      if (!name || !message) return;

      const newBlessing = {
        name: name,
        message: message,
        likes: 0,
        timestamp: Date.now()
      };

      console.log("Submitting blessing from mobile/web...", newBlessing);

      // Direct HTTPS REST POST (Guaranteed 100% delivery across all mobile browsers & cellular data)
      const firebaseUrl = `${firebaseConfig.databaseURL}/blessings.json`;

      try {
        const response = await fetch(firebaseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newBlessing)
        });

        if (response.ok) {
          const resData = await response.json();
          console.log("✅ Live blessing posted to Firebase via HTTPS! Key:", resData.name);
          showToast("Thank you! Your blessing & dua has been added ✨");
        } else {
          throw new Error("HTTP " + response.status);
        }
      } catch (err) {
        console.warn("⚠️ REST POST error, trying SDK push:", err);
        if (isFirebaseConfigured && db) {
          db.ref('blessings').push(newBlessing).then(() => {
            showToast("Thank you! Your blessing & dua has been added ✨");
          }).catch(e => {
            showToast("Error: " + e.message);
          });
        }
      }

      guestNameInput.value = '';
      guestMessageInput.value = '';

      if (blessingsCarousel) {
        blessingsCarousel.scrollTo({ left: 0, behavior: 'smooth' });
      }

      if (typeof confetti === 'function') {
        confetti({
          particleCount: 40,
          spread: 60,
          origin: { y: 0.7 },
          colors: ['#0F1F38', '#C5A059', '#5C7897', '#DFB76C']
        });
      }
    });
  }

  function showToast(msg) {
    if (!blessingToast) return;
    blessingToast.textContent = msg;
    blessingToast.style.display = 'block';
    setTimeout(() => {
      blessingToast.style.display = 'none';
    }, 4000);
  }

  initBlessingsSync();



});

