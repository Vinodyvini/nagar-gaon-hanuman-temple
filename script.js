// ===== MOBILE MENU =====
const hamburger = document.getElementById('hamburger');
const navLinks = document.querySelector('.nav-links');

hamburger.addEventListener('click', () => navLinks.classList.toggle('open'));
navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => navLinks.classList.remove('open'));
});

// ===== SMOOTH SCROLL =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
});

// ===== ALLOWED NUMBERS =====
const ALLOWED = ['7738379633', '7080079762'];

let isAdmin = false;

// ===== ADMIN MODAL =====
function openAdminModal() {
    document.getElementById('adminPhone').value = '';
    document.getElementById('loginError').textContent = '';
    document.getElementById('adminModal').classList.add('active');
}

function closeAdminModal() {
    document.getElementById('adminModal').classList.remove('active');
}

function verifyAdmin() {
    const phone = document.getElementById('adminPhone').value.trim();
    if (ALLOWED.includes(phone)) {
        isAdmin = true;
        document.body.classList.add('admin-mode');
        closeAdminModal();
        document.getElementById('uploadModal').classList.add('active');
        document.getElementById('uploadNote').textContent = '';
        document.getElementById('uploadTitle').value = '';
        document.getElementById('uploadFile').value = '';
    } else {
        document.getElementById('loginError').textContent = '❌ यह नंबर अनुमत नहीं है।';
    }
}

// ===== UPLOAD MODAL =====
function closeUploadModal() {
    document.getElementById('uploadModal').classList.remove('active');
}

function uploadMedia() {
    const title = document.getElementById('uploadTitle').value.trim();
    const fileInput = document.getElementById('uploadFile');
    const file = fileInput.files[0];
    const noteEl = document.getElementById('uploadNote');

    if (!title) { noteEl.textContent = '⚠️ कृपया शीर्षक लिखें।'; return; }
    if (!file) { noteEl.textContent = '⚠️ कृपया फ़ाइल चुनें।'; return; }

    noteEl.textContent = '⏳ अपलोड हो रहा है...';

    const isVideo = file.type.startsWith('video/');

    if (isVideo) {
        const url = URL.createObjectURL(file);
        addVideoCard(title, url);
        saveToStorage(title, url, 'video');
        noteEl.textContent = '✅ वीडियो जोड़ा गया!';
        setTimeout(closeUploadModal, 1000);
    } else {
        compressImage(file, (compressedUrl) => {
            addImageCard(title, compressedUrl);
            saveToStorage(title, compressedUrl, 'image');
            noteEl.textContent = '✅ फ़ोटो जोड़ी गई!';
            setTimeout(closeUploadModal, 1000);
        });
    }
}

// ===== IMAGE COMPRESSION =====
function compressImage(file, callback) {
    const reader = new FileReader();
    reader.onload = function (e) {
        const img = new Image();
        img.onload = function () {
            const canvas = document.createElement('canvas');
            const MAX = 800;
            let w = img.width, h = img.height;
            if (w > MAX) { h = Math.round(h * MAX / w); w = MAX; }
            canvas.width = w;
            canvas.height = h;
            canvas.getContext('2d').drawImage(img, 0, 0, w, h);
            callback(canvas.toDataURL('image/jpeg', 0.75));
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

// ===== ADD IMAGE CARD =====
function addImageCard(title, src) {
    const grid = document.querySelector('.gallery-grid');
    const div = document.createElement('div');
    div.className = 'gallery-item';
    div.dataset.id = 'dynamic-' + Date.now();
    div.innerHTML = `
        <button class="delete-btn admin-only" onclick="deleteCard(this)" title="हटाएं">🗑️</button>
        <img src="${src}" alt="${title}" class="gallery-img">
        <p class="gallery-card-title">${title}</p>
    `;
    grid.appendChild(div);
    if (isAdmin) div.querySelector('.delete-btn').style.display = 'block';
}

// ===== ADD VIDEO CARD =====
function addVideoCard(title, src) {
    const grid = document.querySelector('.gallery-grid');
    const div = document.createElement('div');
    div.className = 'gallery-item';
    div.dataset.id = 'dynamic-' + Date.now();
    div.innerHTML = `
        <button class="delete-btn admin-only" onclick="deleteCard(this)" title="हटाएं">🗑️</button>
        <video src="${src}" class="gallery-video" controls></video>
        <p class="gallery-card-title">${title}</p>
    `;
    grid.appendChild(div);
    if (isAdmin) div.querySelector('.delete-btn').style.display = 'block';
}

// ===== DELETE CARD =====
function deleteCard(btn) {
    if (!isAdmin) return;
    if (confirm('क्या आप इस कार्ड को हटाना चाहते हैं?')) {
        const card = btn.closest('.gallery-item');
        const id = card.dataset.id;
        card.remove();
        removeFromStorage(id);
    }
}

// ===== LOCAL STORAGE =====
function saveToStorage(title, src, type) {
    const items = JSON.parse(localStorage.getItem('templeGallery') || '[]');
    items.push({ id: 'dynamic-' + Date.now(), title, src, type });
    localStorage.setItem('templeGallery', JSON.stringify(items));
}

function removeFromStorage(id) {
    let items = JSON.parse(localStorage.getItem('templeGallery') || '[]');
    items = items.filter(i => i.id !== id);
    localStorage.setItem('templeGallery', JSON.stringify(items));
}

function loadFromStorage() {
    const items = JSON.parse(localStorage.getItem('templeGallery') || '[]');
    items.forEach(item => {
        if (item.type === 'video') addVideoCard(item.title, item.src);
        else addImageCard(item.title, item.src);
    });
}

// Load saved items on page load
window.addEventListener('load', loadFromStorage);
