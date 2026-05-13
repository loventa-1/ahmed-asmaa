// script.js
/* ════════════════════════════════════════════════════════════════════
   WEDDING INVITATION · script.js (Ahmed & Asmaa)
   Glassmorphism + Countdown Timer + Music Control + Fixed Autoplay + Social Footer
   ════════════════════════════════════════════════════════════════════ */

"use strict";

const CONFIG = {
  groomName: "Ahmed",
  brideName: "Asmaa",
  groomNameAr: "أحمد",
  brideNameAr: "أسماء",
  weddingDate: "July 11, 2026",
  weddingDateAr: "١١ يوليو ٢٠٢٦",
  weddingTime: "8:00 PM",
  weddingLocation: "Roland open air",
  weddingLocationAr: "رولاند",
  weddingMapLink: "https://www.google.com/maps?q=30.7066731,31.5688249",
  crestImage: "assets/images/logo (1).webp",
  doorStaticBg: "assets/images/photo_2026-04-30_07-13-50.jpg",
  doorGif: "assets/images/IMG_4681.MP4",
  detailsBg: "assets/images/background.jpg",
  musicUrl: "assets/music/music1.mp3",

  // ============================================
  // SOCIAL MEDIA VARIABLES - UPDATE THESE LINKS
  // ============================================
  socialLinks: {
    whatsapp: "https://wa.me/201505646406", // WhatsApp number link (use international format)
    phone: "tel:+201505646406", // Phone number for calling
    tiktok: "https://www.tiktok.com/@loventa68", // TikTok profile link
    instagram: "https://www.instagram.com/love__nta", // Instagram profile link
    facebook: "https://www.facebook.com/share/185aURuj9a/?mibextid=wwXIfr", // Facebook profile link
  },
  // Phone number to display (formatted nicely)
  phoneNumber: "+20 150 564 6406",
  phoneNumberAr: "+20 150 564 6406",

  assetsToPreload: [],
};

CONFIG.assetsToPreload = [
  CONFIG.crestImage,
  CONFIG.doorStaticBg,
  CONFIG.doorGif,
  CONFIG.detailsBg,
  CONFIG.musicUrl,
].filter(Boolean);

let currentLang = "en";
let loadProgress = 0;
let doorPlayed = false;
let bgMusic = null;
let countdownInterval = null;
let isMusicPlaying = false;
let audioContextUnlocked = false;

const pageLoading = document.getElementById("page-loading");
const pageDoor = document.getElementById("page-door");
const pageDetails = document.getElementById("page-details");
const loadingBar = document.getElementById("loading-bar");
const doorGif = document.getElementById("door-gif");
const doorGlowRing = document.getElementById("door-glow-ring");
const knockBtn = document.getElementById("knock-btn");
const langBtnDoor = document.getElementById("lang-btn-door");
const langBtnDet = document.getElementById("lang-btn-details");
const particles = document.getElementById("particles");
const petalsWrap = document.getElementById("petals");
const musicControlBtn = document.getElementById("music-control-btn");

const daysEl = document.getElementById("days");
const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");
const countdownMsgEn = document.getElementById("countdown-message");
const countdownMsgAr = document.getElementById("countdown-message-ar");

// ============================================
// INITIALIZE SOCIAL MEDIA LINKS
// ============================================
function initSocialLinks() {
  // Set WhatsApp link
  const whatsappLink = document.getElementById("social-whatsapp");
  if (whatsappLink && CONFIG.socialLinks.whatsapp) {
    whatsappLink.href = CONFIG.socialLinks.whatsapp;
    whatsappLink.setAttribute("data-platform", "whatsapp");
  }

  // Set Phone link
  const phoneLink = document.getElementById("social-phone");
  if (phoneLink && CONFIG.socialLinks.phone) {
    phoneLink.href = CONFIG.socialLinks.phone;
    phoneLink.setAttribute("data-platform", "phone");
  }

  // Set TikTok link
  const tiktokLink = document.getElementById("social-tiktok");
  if (tiktokLink && CONFIG.socialLinks.tiktok) {
    tiktokLink.href = CONFIG.socialLinks.tiktok;
    tiktokLink.setAttribute("data-platform", "tiktok");
  }

  // Set Instagram link
  const instagramLink = document.getElementById("social-instagram");
  if (instagramLink && CONFIG.socialLinks.instagram) {
    instagramLink.href = CONFIG.socialLinks.instagram;
    instagramLink.setAttribute("data-platform", "instagram");
  }

  // Set Facebook link
  const facebookLink = document.getElementById("social-facebook");
  if (facebookLink && CONFIG.socialLinks.facebook) {
    facebookLink.href = CONFIG.socialLinks.facebook;
    facebookLink.setAttribute("data-platform", "facebook");
  }

  // Set phone number display
  const phoneNumberLink = document.getElementById("phone-number-link");
  if (phoneNumberLink) {
    phoneNumberLink.href =
      CONFIG.socialLinks.phone ||
      `tel:${CONFIG.phoneNumber.replace(/\s/g, "")}`;
    phoneNumberLink.textContent = CONFIG.phoneNumber;
    // Update Arabic phone number when language changes
    const updatePhoneNumber = () => {
      if (document.documentElement.lang === "ar") {
        phoneNumberLink.textContent = CONFIG.phoneNumberAr;
      } else {
        phoneNumberLink.textContent = CONFIG.phoneNumber;
      }
    };
    updatePhoneNumber();

    // Watch for language changes on phone number
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === "lang") {
          updatePhoneNumber();
        }
      });
    });
    observer.observe(document.documentElement, { attributes: true });
  }
}

function unlockAudioContext() {
  if (audioContextUnlocked || !bgMusic) return;
  const unlock = () => {
    if (audioContextUnlocked) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      const context = new AudioContext();
      const gain = context.createGain();
      gain.gain.value = 0;
      gain.connect(context.destination);
      const oscillator = context.createOscillator();
      oscillator.connect(gain);
      oscillator.start(0);
      oscillator.stop(0.001);
      context.close();
    }
    if (bgMusic && bgMusic.paused) {
      const playPromise = bgMusic.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            bgMusic.pause();
            bgMusic.currentTime = 0;
            audioContextUnlocked = true;
          })
          .catch(() => {});
      }
    }
    audioContextUnlocked = true;
  };
  document.addEventListener("click", unlock, { once: true });
  document.addEventListener("touchstart", unlock, { once: true });
}

function initCountdown() {
  if (!daysEl) return;
  const dateTimeString = `${CONFIG.weddingDate} ${CONFIG.weddingTime}`;
  let targetDate = new Date(dateTimeString);
  if (isNaN(targetDate.getTime())) {
    targetDate = new Date(2026, 6, 11, 20, 0, 0);
  }
  function updateTimer() {
    const now = new Date();
    const diff = targetDate - now;
    if (diff <= 0) {
      if (countdownInterval) clearInterval(countdownInterval);
      daysEl.textContent = "00";
      hoursEl.textContent = "00";
      minutesEl.textContent = "00";
      secondsEl.textContent = "00";
      if (countdownMsgEn)
        countdownMsgEn.textContent = "✨ The celebration has begun! ✨";
      if (countdownMsgAr) countdownMsgAr.textContent = "✨ بدأ الاحتفال! ✨";
      return;
    }
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    daysEl.textContent = days.toString().padStart(2, "0");
    hoursEl.textContent = hours.toString().padStart(2, "0");
    minutesEl.textContent = minutes.toString().padStart(2, "0");
    secondsEl.textContent = seconds.toString().padStart(2, "0");
  }
  updateTimer();
  countdownInterval = setInterval(updateTimer, 1000);
}

function initAudio() {
  bgMusic = document.getElementById("bg-music");
  if (CONFIG.musicUrl && bgMusic) {
    bgMusic.src = CONFIG.musicUrl;
    bgMusic.load();
    bgMusic.loop = true;
    bgMusic.volume = 0.65;
    bgMusic.muted = false;
    unlockAudioContext();
  }
}

function initMusicControl() {
  if (!musicControlBtn) return;
  const musicIcon = musicControlBtn.querySelector(".music-icon");
  const musicText = musicControlBtn.querySelectorAll(".music-text");
  const updateButtonUI = () => {
    if (musicIcon) musicIcon.textContent = isMusicPlaying ? "🔊" : "🔇";
    musicText.forEach((text) => {
      if (text.classList.contains("en-text")) {
        text.textContent = isMusicPlaying ? "Music On" : "Music Off";
      } else if (text.classList.contains("ar-text")) {
        text.textContent = isMusicPlaying ? "موسيقى" : "إيقاف";
      }
    });
  };
  const toggleMusic = (e) => {
    e.stopPropagation();
    if (!bgMusic) return;
    if (isMusicPlaying) {
      bgMusic.pause();
      isMusicPlaying = false;
    } else {
      const playPromise = bgMusic.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            isMusicPlaying = true;
            updateButtonUI();
          })
          .catch((error) => {
            console.log("Playback prevented:", error);
            isMusicPlaying = false;
            updateButtonUI();
            if (!audioContextUnlocked) unlockAudioContext();
          });
      }
    }
    updateButtonUI();
  };
  musicControlBtn.addEventListener("click", toggleMusic);
  updateButtonUI();
}

function fadeInMusic(el, vol = 0.65, ms = 1500) {
  if (!el) return;
  el.volume = 0;
  const playPromise = el.play();
  if (playPromise !== undefined) {
    playPromise
      .then(() => {
        isMusicPlaying = true;
        const step = vol / (ms / 50);
        const id = setInterval(() => {
          if (el.volume + step < vol) el.volume += step;
          else {
            el.volume = vol;
            clearInterval(id);
          }
        }, 50);
        if (musicControlBtn) {
          const musicIcon = musicControlBtn.querySelector(".music-icon");
          if (musicIcon) musicIcon.textContent = "🔊";
        }
      })
      .catch((e) => console.log("Audio play error:", e));
  }
}

function playDoor() {
  if (doorPlayed) return;
  doorPlayed = true;
  doorGif.src = CONFIG.doorGif;
  doorGif.load();
  doorGif.currentTime = 0;
  doorGif.muted = true;
  doorGif.play().catch((e) => console.warn("Video error:", e));
  if (bgMusic && CONFIG.musicUrl) {
    bgMusic.currentTime = 0;
    fadeInMusic(bgMusic, 0.65, 1500);
  }
  document.querySelector(".door-bg-wrap").classList.add("revealed");
  doorGlowRing.classList.add("active");
  knockBtn.style.opacity = "0";
  knockBtn.style.pointerEvents = "none";
  let transitionDone = false;
  const goToDetails = () => {
    if (transitionDone) return;
    transitionDone = true;
    transitionToPage(pageDoor, pageDetails, () => {
      spawnPetals();
      animateDetailCards();
      initCountdown();
    });
  };
  doorGif.addEventListener("ended", goToDetails, { once: true });
  setTimeout(goToDetails, 15000);
}

function injectContent() {
  document
    .querySelectorAll(".groom-name-en")
    .forEach((el) => (el.textContent = CONFIG.groomName));
  document
    .querySelectorAll(".bride-name-en")
    .forEach((el) => (el.textContent = CONFIG.brideName));
  document
    .querySelectorAll(".groom-name-ar")
    .forEach((el) => (el.textContent = CONFIG.groomNameAr));
  document
    .querySelectorAll(".bride-name-ar")
    .forEach((el) => (el.textContent = CONFIG.brideNameAr));
  document
    .querySelectorAll(".wedding-date-en")
    .forEach((el) => (el.textContent = CONFIG.weddingDate));
  document
    .querySelectorAll(".wedding-date-ar")
    .forEach((el) => (el.textContent = CONFIG.weddingDateAr));
  document
    .querySelectorAll(".wedding-time")
    .forEach((el) => (el.textContent = CONFIG.weddingTime));
  document
    .querySelectorAll(".wedding-location-en")
    .forEach((el) => (el.textContent = CONFIG.weddingLocation));
  document
    .querySelectorAll(".wedding-location-ar")
    .forEach((el) => (el.textContent = CONFIG.weddingLocationAr));
  document
    .querySelectorAll(".wedding-map-btn")
    .forEach((btn) => (btn.href = CONFIG.weddingMapLink));
  const year = CONFIG.weddingDate.match(/\d{4}/)?.[0] || "2026";
  document
    .querySelectorAll(".wedding-year, .wedding-year-ar")
    .forEach((el) => (el.textContent = year));
  document
    .querySelectorAll(".crest-img, #hero-crest-img")
    .forEach((img) => (img.src = CONFIG.crestImage));
}

function spawnParticles() {
  for (let i = 0; i < 22; i++) {
    const p = document.createElement("div");
    p.className = "particle";
    const size = Math.random() * 6 + 2;
    p.style.cssText = `width:${size}px;height:${size}px;left:${Math.random() * 100}%;animation-duration:${Math.random() * 12 + 8}s;animation-delay:${Math.random() * 10}s;`;
    particles.appendChild(p);
  }
}

function spawnPetals() {
  if (!petalsWrap) return;
  petalsWrap.innerHTML = "";
  for (let i = 0; i < 18; i++) {
    const p = document.createElement("div");
    p.className = "petal";
    const size = Math.random() * 8 + 4;
    p.style.cssText = `width:${size}px;height:${size}px;left:${Math.random() * 100}%;animation-duration:${Math.random() * 18 + 12}s;animation-delay:${Math.random() * 14}s;`;
    petalsWrap.appendChild(p);
  }
}

function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
}
function setBar(target) {
  const from = loadProgress;
  const start = performance.now();
  const duration = 400;
  function step(now) {
    const t = Math.min((now - start) / duration, 1);
    loadProgress = from + (target - from) * easeInOut(t);
    loadingBar.style.width = loadProgress + "%";
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function preloadAllAssets() {
  const total = CONFIG.assetsToPreload.length;
  if (total === 0) return Promise.resolve();
  let loaded = 0;
  const BAR_START = 10,
    BAR_END = 90;
  function onAssetDone() {
    loaded++;
    setBar(BAR_START + (loaded / total) * (BAR_END - BAR_START));
  }
  const promises = CONFIG.assetsToPreload.map(
    (src) =>
      new Promise((resolve) => {
        const isVideo = src.match(/\.(mp4|webm|mov)$/i);
        const isAudio = src.match(/\.(mp3|wav|ogg)$/i);
        if (isVideo) {
          const video = document.createElement("video");
          video.preload = "auto";
          video.src = src;
          video.load();
          const timeout = setTimeout(() => resolve(), 12000);
          video.addEventListener(
            "canplaythrough",
            () => {
              clearTimeout(timeout);
              onAssetDone();
              resolve();
            },
            { once: true },
          );
          video.addEventListener(
            "error",
            () => {
              clearTimeout(timeout);
              onAssetDone();
              resolve();
            },
            { once: true },
          );
        } else if (isAudio) {
          const audio = new Audio();
          audio.preload = "auto";
          audio.src = src;
          const timeout = setTimeout(() => resolve(), 12000);
          audio.addEventListener(
            "canplaythrough",
            () => {
              clearTimeout(timeout);
              onAssetDone();
              resolve();
            },
            { once: true },
          );
          audio.addEventListener(
            "error",
            () => {
              clearTimeout(timeout);
              onAssetDone();
              resolve();
            },
            { once: true },
          );
          audio.load();
        } else {
          const img = new Image();
          const timeout = setTimeout(() => resolve(), 12000);
          img.onload = img.onerror = () => {
            clearTimeout(timeout);
            onAssetDone();
            resolve();
          };
          img.src = src;
        }
      }),
  );
  return Promise.all(promises);
}

async function runLoadingScreen() {
  setBar(10);
  spawnParticles();
  await Promise.all([
    preloadAllAssets(),
    new Promise((r) => setTimeout(r, 2000)),
  ]);
  setBar(100);
  await new Promise((r) => setTimeout(r, 600));
  transitionToPage(pageLoading, pageDoor);
}

function transitionToPage(fromPage, toPage, cb) {
  fromPage.classList.add("fade-out");
  setTimeout(() => {
    fromPage.classList.remove("active", "fade-out");
    toPage.classList.add("active");
    if (cb) cb();
  }, 900);
}

function animateDetailCards() {
  pageDetails.querySelectorAll(".detail-card").forEach((c, i) => {
    c.style.animation = "cardEntrance 0.8s ease both";
    c.style.animationDelay = i * 0.15 + "s";
  });
}

function toggleLanguage() {
  currentLang = currentLang === "en" ? "ar" : "en";
  document.documentElement.lang = currentLang;
  localStorage.setItem("wedding-lang", currentLang);
}

knockBtn.addEventListener("click", playDoor);
langBtnDoor.addEventListener("click", toggleLanguage);
langBtnDet.addEventListener("click", toggleLanguage);

document.addEventListener("DOMContentLoaded", async () => {
  const savedLang = localStorage.getItem("wedding-lang");
  if (savedLang === "ar" || savedLang === "en") {
    currentLang = savedLang;
    document.documentElement.lang = currentLang;
  }
  initAudio();
  initMusicControl();
  injectContent();
  initSocialLinks(); // Initialize social media links
  pageLoading.classList.add("active");
  doorGif.removeAttribute("src");
  await runLoadingScreen();
});
