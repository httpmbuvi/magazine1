// --- GLOBAL & INIT ---
document.addEventListener('DOMContentLoaded', () => {
    highlightActiveNav();
    setupGalleryModal();
    loadDynamicContent();
    
    if (window.location.pathname.includes('admin.html')) {
        setupAdminLogic();
    }
});

// 1. Active Navigation Link Highlighting
function highlightActiveNav() {
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('nav a');

    navLinks.forEach(link => {
        if (link.getAttribute('href') === currentPath) {
            link.classList.add('active');
        }
    });
}

// 2. Gallery Modal Logic
function setupGalleryModal() {
    const galleryGrid = document.querySelector('.gallery-grid');
    if (!galleryGrid) return;

    // Create Modal Elements dynamically
    const modal = document.createElement('div');
    modal.classList.add('modal');
    modal.innerHTML = '<img src="" alt="Enlarged View">';
    document.body.appendChild(modal);
    const modalImg = modal.querySelector('img');

    // Use Event Delegation for dynamic images
    galleryGrid.addEventListener('click', (e) => {
        if (e.target.tagName === 'IMG') {
            modalImg.src = e.target.src;
            modal.style.display = 'flex';
        }
    });

    // Close Modal
    modal.addEventListener('click', () => modal.style.display = 'none');
}

// 3. Load Dynamic Content (Staff, Gallery, Magazine)
function loadDynamicContent() {
    // Load Staff
    const staffContainer = document.querySelector('.staff-item')?.parentElement;
    if (staffContainer && window.location.pathname.includes('staff.html')) {
        const staff = JSON.parse(localStorage.getItem('saf_staff')) || [];
        staff.forEach(member => {
            const div = document.createElement('div');
            div.className = 'staff-item';
            div.innerHTML = `
                <img src="${member.img}" class="staff-img" alt="${member.name}">
                <div class="staff-details">
                    <h3>${member.name}</h3>
                    <p style="color: var(--saf-green); font-weight: bold; margin-bottom: 0.5rem;">${member.role}</p>
                    <p>Team member at Safaricom Sarit.</p>
                </div>`;
            staffContainer.appendChild(div);
        });
    }

    // Load Gallery
    const galleryGrid = document.querySelector('.gallery-grid');
    if (galleryGrid) {
        const gallery = JSON.parse(localStorage.getItem('saf_gallery')) || [];
        gallery.forEach(item => {
            const div = document.createElement('div');
            div.className = 'card';
            div.innerHTML = `
                <img src="${item.img}" class="card-img" alt="${item.caption}">
                <div class="card-content">
                    <h3>Highlight</h3>
                    <p>${item.caption}</p>
                </div>`;
            galleryGrid.appendChild(div);
        });
    }

    // Load Magazine Posts
    const magazineGrid = document.querySelector('.grid');
    if (magazineGrid && window.location.pathname.includes('magazine.html')) {
        const posts = JSON.parse(localStorage.getItem('saf_posts')) || [];
        posts.forEach(post => {
            const article = document.createElement('article');
            article.className = 'card';
            article.innerHTML = `
                <img src="${post.img}" class="card-img" alt="${post.title}">
                <div class="card-content">
                    <span class="badge">NEW</span>
                    <span class="meta">${post.date}</span>
                    <h3>${post.title}</h3>
                    <p>${post.desc}</p>
                    <br><a href="#" style="color: var(--saf-green); font-weight: bold;">Read More &rarr;</a>
                </div>`;
            magazineGrid.prepend(article); // Add new posts to the top
        });
    }
}

// 4. Admin Logic
function setupAdminLogic() {
    const loginPanel = document.getElementById('login-panel');
    const dashboard = document.getElementById('admin-dashboard');
    const loginForm = document.getElementById('login-form');
    const logoutBtn = document.getElementById('logout-btn');

    // Check if already logged in
    if (sessionStorage.getItem('saf_admin_session')) {
        showDashboard();
    }

    // Handle Login
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const password = document.getElementById('admin-password').value;
            if (password === 'admin2025') { // Hardcoded Password
                sessionStorage.setItem('saf_admin_session', 'true');
                showDashboard();
            } else {
                alert('Incorrect Password!');
            }
        });
    }

    // Handle Logout
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            sessionStorage.removeItem('saf_admin_session');
            window.location.reload();
        });
    }

    function showDashboard() {
        if(loginPanel) loginPanel.style.display = 'none';
        if(dashboard) dashboard.style.display = 'block';
    }

    const handleForm = (formId, storageKey, processFields) => {
        const form = document.getElementById(formId);
        if (!form) return;
        
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const fileInput = form.querySelector('input[type="file"]');
            if (!fileInput.files[0]) return alert("Please select an image.");

            try {
                const base64 = await toBase64(fileInput.files[0]);
                const newItem = { ...processFields(), img: base64, id: Date.now() };
                
                const data = JSON.parse(localStorage.getItem(storageKey)) || [];
                data.push(newItem);
                localStorage.setItem(storageKey, JSON.stringify(data));
                
                alert("Item Added Successfully!");
                form.reset();
                renderAdminList(storageKey, formId.replace('add-', 'admin-').replace('-form', '-list'));
            } catch (error) {
                console.error(error);
                if (error.name === 'QuotaExceededError') alert("Storage Full! Image is too large. Please use smaller images or delete old items.");
                else alert("Error: " + error.message);
            }
        });
        
        // Initial Render of list
        renderAdminList(storageKey, formId.replace('add-', 'admin-').replace('-form', '-list'));
    };

    handleForm('add-staff-form', 'saf_staff', () => ({
        name: document.getElementById('staff-name').value,
        role: document.getElementById('staff-role').value
    }));

    handleForm('add-gallery-form', 'saf_gallery', () => ({
        caption: document.getElementById('gallery-caption').value
    }));

    handleForm('add-post-form', 'saf_posts', () => ({
        title: document.getElementById('post-title').value,
        desc: document.getElementById('post-desc').value,
        date: new Date().toLocaleDateString()
    }));
}

function renderAdminList(key, listId) {
    const list = document.getElementById(listId);
    if (!list) return;
    list.innerHTML = '';
    const data = JSON.parse(localStorage.getItem(key)) || [];
    data.forEach((item, index) => {
        const div = document.createElement('div');
        div.style.cssText = 'padding:10px; border-bottom:1px solid #eee; display:flex; justify-content:space-between;';
        div.innerHTML = `<span>${item.name || item.title || item.caption}</span> <button onclick="window.deleteItem('${key}', ${index})" style="color:red;border:none;background:none;cursor:pointer;">Delete</button>`;
        list.appendChild(div);
    });
}

window.deleteItem = (key, index) => {
    const data = JSON.parse(localStorage.getItem(key));
    data.splice(index, 1);
    localStorage.setItem(key, JSON.stringify(data));
    location.reload();
};

const toBase64 = file => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result); // Resolve with the Base64 string
    reader.onerror = error => { console.error("Error reading file:", error); reject(error); }; // Log error
});