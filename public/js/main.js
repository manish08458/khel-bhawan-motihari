/**
 * Khel Bhawan Gym - Main frontend script
 * Smooth scroll, animated sections, contact form, gallery load
 */

(function () {
  'use strict';

  // Current year in footer
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Smooth scroll for anchor links with fixed navbar offset; close mobile menu on link click
  const navbarCollapse = document.querySelector('#navbarNav');
  const navLinks = document.querySelectorAll('.navbar a[href^="#"]');
  const headerOffset = 80;

  navLinks.forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        const top = target.getBoundingClientRect().top + window.pageYOffset - headerOffset;
        window.scrollTo({ top: top, behavior: 'smooth' });
        if (navbarCollapse && navbarCollapse.classList.contains('show')) {
          navbarCollapse.classList.remove('show');
          var toggler = document.querySelector('.navbar-toggler');
          if (toggler) toggler.setAttribute('aria-expanded', 'false');
        }
      }
    });
  });

  // Animated sections on scroll
  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -80px 0px',
    threshold: 0.1
  };

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, observerOptions);

  document.querySelectorAll('.animate-on-scroll').forEach(function (el) {
    observer.observe(el);
  });

  // Hero content visible on load
  const heroContent = document.querySelector('.hero-content');
  if (heroContent) {
    heroContent.classList.add('visible');
  }

  // Contact form submit
  const contactForm = document.getElementById('contact-form');
  const contactMessage = document.getElementById('contact-message');

  if (contactForm) {
    contactForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      contactMessage.textContent = '';
      const btn = contactForm.querySelector('button[type="submit"]');
      const originalText = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Sending...';

      const formData = {
        name: contactForm.querySelector('[name="name"]').value.trim(),
        phone: contactForm.querySelector('[name="phone"]').value.trim(),
        message: contactForm.querySelector('[name="message"]').value.trim()
      };

      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        const data = await res.json();

        if (data.success) {
          contactMessage.textContent = data.message || 'Message sent successfully!';
          contactMessage.classList.remove('text-danger');
          contactMessage.classList.add('text-success');
          contactForm.reset();
        } else {
          contactMessage.textContent = data.message || 'Something went wrong.';
          contactMessage.classList.remove('text-success');
          contactMessage.classList.add('text-danger');
        }
      } catch (err) {
        contactMessage.textContent = 'Network error. Please try again.';
        contactMessage.classList.remove('text-success');
        contactMessage.classList.add('text-danger');
      }

      btn.disabled = false;
      btn.textContent = originalText;
    });
  }

  // Load gallery photos from API
  const galleryGrid = document.getElementById('gallery-grid');
  const galleryPlaceholder = document.getElementById('gallery-placeholder');

  async function loadGallery() {
    if (!galleryGrid) return;
    try {
      const res = await fetch('/api/photos');
      const data = await res.json();

      if (data.success && data.photos && data.photos.length > 0) {
        if (galleryPlaceholder) galleryPlaceholder.classList.remove('d-none');

        data.photos.forEach(function (photo) {
          const col = document.createElement('div');
          col.className = 'col-6 col-md-4 col-lg animate-on-scroll';
          col.innerHTML =
            '<div class="gallery-item">' +
            '<img src="' + escapeHtml(photo.imageUrl) + '" alt="Gym photo" loading="lazy">' +
            '</div>';
          galleryGrid.insertBefore(col, galleryPlaceholder);
        });

        galleryGrid.querySelectorAll('.animate-on-scroll').forEach(function (el) {
          observer.observe(el);
        });
      }
    } catch (err) {
      console.error('Gallery load error:', err);
    }
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  loadGallery();

  // Image lightbox for gallery
  const lightbox = document.getElementById('image-lightbox');
  const lightboxImg = lightbox ? lightbox.querySelector('img') : null;

  if (galleryGrid && lightbox && lightboxImg) {
    function openLightbox(img) {
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt || 'Gym photo';
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      if (!lightbox.classList.contains('open')) return;
      lightbox.classList.remove('open');
      lightbox.setAttribute('aria-hidden', 'true');
      lightboxImg.src = '';
      document.body.style.overflow = '';
    }

    galleryGrid.addEventListener('click', function (e) {
      const img = e.target.closest('.gallery-item img');
      if (!img) return;
      e.preventDefault();
      openLightbox(img);
    });

    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' || e.key === 'Esc') {
        closeLightbox();
      }
    });
  }
})();
