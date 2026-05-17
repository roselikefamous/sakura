import './style.css'

document.addEventListener('DOMContentLoaded', () => {
  // Mobile Menu Toggle
  const hamburger = document.getElementById('hamburger');
  const navLinksContainer = document.getElementById('nav-links');

  if (hamburger && navLinksContainer) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navLinksContainer.classList.toggle('active');
    });

    // Close menu when a link is clicked
    const navItems = navLinksContainer.querySelectorAll('a');
    navItems.forEach(item => {
      item.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navLinksContainer.classList.remove('active');
      });
    });
  }

  // Navigation active state on scroll
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-links a');

  window.addEventListener('scroll', () => {
    let current = '';
    
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (scrollY >= (sectionTop - 200)) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href').includes(current)) {
        link.classList.add('active');
      }
    });
  });

  // Dynamische Uhrzeit-Auswahl basierend auf dem gewählten Datum
  const dateInput = document.getElementById('date');
  const timeSelect = document.getElementById('time');

  // Feiertags-Berechnung für NRW (Essen)
  function isHoliday(date) {
    const d = date.getDate();
    const m = date.getMonth() + 1;
    const y = date.getFullYear();

    // Feste Feiertage
    if (d === 1 && m === 1) return true; // Neujahr
    if (d === 1 && m === 5) return true; // Tag der Arbeit
    if (d === 3 && m === 10) return true; // Tag der Deutschen Einheit
    if (d === 1 && m === 11) return true; // Allerheiligen
    if (d === 25 && m === 12) return true; // 1. Weihnachtstag
    if (d === 26 && m === 12) return true; // 2. Weihnachtstag

    // Bewegliche Feiertage (Osterformel)
    const a = y % 19;
    const b = y % 4;
    const c = y % 7;
    const k = Math.floor(y / 100);
    const p = Math.floor((13 + 8 * k) / 25);
    const q = Math.floor(k / 4);
    const M = (15 - p + k - q) % 30;
    const N = (4 + k - q) % 7;
    const d_easter = (19 * a + M) % 30;
    const e_easter = (2 * b + 4 * c + 6 * d_easter + N) % 7;
    
    let easterDate = new Date(y, 2, 22 + d_easter + e_easter);
    if (d_easter === 29 && e_easter === 6) { easterDate = new Date(y, 3, 19); }
    if (d_easter === 28 && e_easter === 6 && ((11 * M + 11) % 30 < 19)) { easterDate = new Date(y, 3, 18); }

    const easterTime = easterDate.getTime();
    const oneDay = 24 * 60 * 60 * 1000;

    const karfreitag = new Date(easterTime - 2 * oneDay);
    const ostermontag = new Date(easterTime + 1 * oneDay);
    const christiHimmelfahrt = new Date(easterTime + 39 * oneDay);
    const pfingstmontag = new Date(easterTime + 50 * oneDay);
    const fronleichnam = new Date(easterTime + 60 * oneDay);

    const checkMovable = (checkDate) => checkDate.getDate() === d && (checkDate.getMonth() + 1) === m;

    if (checkMovable(karfreitag)) return true;
    if (checkMovable(ostermontag)) return true;
    if (checkMovable(christiHimmelfahrt)) return true;
    if (checkMovable(pfingstmontag)) return true;
    if (checkMovable(fronleichnam)) return true;

    return false;
  }

  if (dateInput && timeSelect) {
    flatpickr(dateInput, {
      minDate: "today",
      locale: "de", // Deutsches Format
      dateFormat: "d.m.Y", // Format: Tag.Monat.Jahr
      disable: [
        function(date) {
          // Dienstag (2) deaktivieren, außer es ist ein Feiertag!
          if (date.getDay() === 2 && !isHoliday(date)) {
            return true;
          }
          return false;
        }
      ],
      onChange: function(selectedDates, dateStr, instance) {
        timeSelect.innerHTML = '<option value="">Bitte wählen</option>';
        
        if (selectedDates.length === 0) {
          timeSelect.disabled = true;
          timeSelect.innerHTML = '<option value="">Bitte zuerst ein Datum wählen</option>';
          return;
        }
        
        const selectedDate = selectedDates[0];
        let day = selectedDate.getDay(); // 0 = Sonntag, 1 = Montag ... 6 = Samstag
        
        // Wenn es ein Feiertag ist, behandle den Tag wie einen Sonntag (0)
        if (isHoliday(selectedDate)) {
          day = 0;
        }

        let times = [];

        timeSelect.disabled = false;

        // Hilfsfunktion zur Generierung von halbstündigen Zeiten
        const generateSlots = (startHour, endHour) => {
          for (let h = startHour; h <= endHour; h++) {
            times.push(`${h.toString().padStart(2, '0')}:00`);
            if (h !== endHour) {
              times.push(`${h.toString().padStart(2, '0')}:30`);
            }
          }
        };

        // Späteste Reservierung 2 Stunden vor Feierabend (23 Uhr -> 21 Uhr)
        if (day === 1 || day === 3 || day === 4) {
          // Mo, Mi, Do: 17:00 - 21:00 Uhr
          generateSlots(17, 21);
        } else if (day === 5 || day === 6) {
          // Fr, Sa: Mittags bis 13 Uhr, Abends 17:00 - 21:00 Uhr
          generateSlots(12, 13);
          generateSlots(17, 21);
        } else if (day === 0) {
          // So (und Feiertage): Durchgehend 12:00 - 21:00 Uhr
          generateSlots(12, 21);
        }

        // Optionen zum Select hinzufügen
        times.forEach(time => {
          const option = document.createElement('option');
          option.value = time;
          option.textContent = `${time} Uhr`;
          timeSelect.appendChild(option);
        });
      }
    });
  }

  // --- AJAX Formular Submission ---
  const resForm = document.getElementById('resForm');
  const formFeedback = document.getElementById('form-feedback');

  if (resForm) {
    resForm.addEventListener('submit', async function(e) {
      e.preventDefault();
      
      const formData = new FormData(resForm);
      const submitBtn = resForm.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn.textContent;
      
      resForm.classList.remove('was-validated');
      
      submitBtn.textContent = 'Wird gesendet...';
      submitBtn.disabled = true;

      try {
        const response = await fetch(resForm.action, {
          method: 'POST',
          body: formData,
          headers: {
            'Accept': 'application/json'
          }
        });

        if (response.ok) {
          formFeedback.innerHTML = '<div class="success-icon">✓</div><p>Vielen Dank! Ihre Reservierungsanfrage wurde erfolgreich versendet.</p>';
          formFeedback.className = 'form-message success';
          formFeedback.style.display = 'flex';
          resForm.style.display = 'none';
          resForm.reset();
          if(timeSelect) timeSelect.disabled = true;
        } else {
          throw new Error('Netzwerk-Antwort war nicht ok.');
        }
      } catch (error) {
        formFeedback.textContent = 'Hoppla! Es gab ein Problem beim Senden. Bitte versuchen Sie es später erneut oder rufen Sie uns an.';
        formFeedback.className = 'form-message error';
        formFeedback.style.display = 'block';
      } finally {
        submitBtn.textContent = originalBtnText;
        submitBtn.disabled = false;
        
        setTimeout(() => {
          formFeedback.style.display = 'none';
          resForm.style.display = 'flex';
        }, 8000);
      }
    });

    const submitBtn = resForm.querySelector('button[type="submit"]');
    submitBtn.addEventListener('click', () => {
      resForm.classList.add('was-validated');
    });
  }

  // --- Map Consent Logik ---
  const loadMapBtn = document.getElementById('load-map-btn');
  const mapConsent = document.getElementById('map-consent');
  const googleMapIframe = document.getElementById('google-map-iframe');

  if (loadMapBtn && mapConsent && googleMapIframe) {
    loadMapBtn.addEventListener('click', () => {
      googleMapIframe.src = googleMapIframe.getAttribute('data-src');
      googleMapIframe.style.display = 'block';
      mapConsent.style.display = 'none';
    });
  }

  // --- Back to Top Button ---
  const backToTopBtn = document.getElementById('back-to-top');
  
  if (backToTopBtn) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 500) {
        backToTopBtn.classList.add('visible');
      } else {
        backToTopBtn.classList.remove('visible');
      }
    });

    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  // --- Lightbox Logic ---
  const galleryImages = document.querySelectorAll('.restaurant-gallery img, .gallery-item img');
  
  if (galleryImages.length > 0) {
    const lightbox = document.createElement('div');
    lightbox.className = 'lightbox';
    lightbox.innerHTML = `
      <span class="lightbox-close">&times;</span>
      <img src="" alt="Enlarged view">
    `;
    document.body.appendChild(lightbox);

    const lightboxImg = lightbox.querySelector('img');
    const lightboxClose = lightbox.querySelector('.lightbox-close');

    galleryImages.forEach(img => {
      img.style.cursor = 'zoom-in';
      img.addEventListener('click', () => {
        lightboxImg.src = img.src;
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent scroll
      });
    });

    const closeLightbox = () => {
      lightbox.classList.remove('active');
      document.body.style.overflow = 'auto';
    };

    lightbox.addEventListener('click', (e) => {
      if (e.target !== lightboxImg) closeLightbox();
    });

    lightboxClose.addEventListener('click', closeLightbox);
    
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('active')) closeLightbox();
    });
  }
});
