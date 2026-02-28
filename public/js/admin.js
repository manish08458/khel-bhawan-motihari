/**
 * Khel Bhawan Gym - Admin page script
 * Upload gym images and view uploaded images
 */

(function () {
  'use strict';

  const uploadForm = document.getElementById('upload-form');
  const photoInput = document.getElementById('photo-input');
  const uploadMessage = document.getElementById('upload-message');
  const adminGallery = document.getElementById('admin-gallery');
  const adminPlaceholder = document.getElementById('admin-placeholder');

  // Load and display uploaded photos
  async function loadPhotos() {
    try {
      const res = await fetch('/api/photos');
      const data = await res.json();

      if (data.success && data.photos && data.photos.length > 0) {
        if (adminPlaceholder) adminPlaceholder.remove();

        adminGallery.innerHTML = '';
        data.photos.forEach(function (photo) {
          const col = document.createElement('div');
          col.className = 'col-md-6 col-lg-4';
          col.innerHTML =
            '<div class="card bg-dark border border-danger border-opacity-25">' +
            '  <img src="' + escapeHtml(photo.imageUrl) + '" class="card-img-top admin-gallery" alt="Gym">' +
            '  <div class="card-body py-2 d-flex justify-content-between align-items-center">' +
            '    <small class="text-white-50 mb-0">' + new Date(photo.createdAt).toLocaleDateString() + '</small>' +
            '    <button type="button" class="btn btn-sm btn-outline-danger admin-delete-photo" data-id="' + escapeHtml(photo._id) + '">Delete</button>' +
            '  </div>' +
            '</div>';
          adminGallery.appendChild(col);
        });
      } else {
        if (!document.getElementById('admin-placeholder')) {
          const p = document.createElement('div');
          p.id = 'admin-placeholder';
          p.className = 'col-12 text-center text-white-50 py-4';
          p.textContent = 'No images yet. Upload above.';
          adminGallery.appendChild(p);
        }
      }
    } catch (err) {
      console.error('Load photos error:', err);
      uploadMessage.textContent = 'Failed to load photos.';
      uploadMessage.classList.add('text-danger');
    }
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // Upload form submit
  if (uploadForm) {
    uploadForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      uploadMessage.textContent = '';
      uploadMessage.classList.remove('text-success', 'text-danger');

      if (!photoInput.files || photoInput.files.length === 0) {
        uploadMessage.textContent = 'Please select an image.';
        uploadMessage.classList.add('text-danger');
        return;
      }

      const file = photoInput.files[0];
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        uploadMessage.textContent = 'File too large. Max 5MB.';
        uploadMessage.classList.add('text-danger');
        return;
      }

      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        uploadMessage.textContent = 'Invalid file type. Use JPEG, PNG, GIF or WebP.';
        uploadMessage.classList.add('text-danger');
        return;
      }

      const formData = new FormData();
      formData.append('photo', file);

      const btn = uploadForm.querySelector('button[type="submit"]');
      const originalText = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Uploading...';

      try {
        const res = await fetch('/api/upload', {
          method: 'POST',
          body: formData
        });
        const data = await res.json();

        if (data.success) {
          uploadMessage.textContent = data.message || 'Uploaded successfully!';
          uploadMessage.classList.add('text-success');
          photoInput.value = '';
          loadPhotos();
        } else {
          uploadMessage.textContent = data.message || 'Upload failed.';
          uploadMessage.classList.add('text-danger');
        }
      } catch (err) {
        uploadMessage.textContent = 'Network error. Please try again.';
        uploadMessage.classList.add('text-danger');
      }

      btn.disabled = false;
      btn.textContent = originalText;
    });
  }

  // Delete photo (via delegation)
  adminGallery.addEventListener('click', async function (e) {
    const btn = e.target.closest('.admin-delete-photo');
    if (!btn) return;

    const id = btn.getAttribute('data-id');
    if (!id) return;

    const confirmed = window.confirm('Delete this photo? This action cannot be undone.');
    if (!confirmed) return;

    uploadMessage.textContent = '';
    uploadMessage.classList.remove('text-success', 'text-danger');

    try {
      const res = await fetch('/api/photos/' + encodeURIComponent(id), {
        method: 'DELETE'
      });
      const data = await res.json();

      if (data.success) {
        uploadMessage.textContent = data.message || 'Photo deleted.';
        uploadMessage.classList.add('text-success');
        loadPhotos();
      } else {
        uploadMessage.textContent = data.message || 'Failed to delete photo.';
        uploadMessage.classList.add('text-danger');
      }
    } catch (err) {
      console.error('Delete photo error:', err);
      uploadMessage.textContent = 'Network error. Please try again.';
      uploadMessage.classList.add('text-danger');
    }
  });

  loadPhotos();
})();
