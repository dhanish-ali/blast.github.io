document.addEventListener('DOMContentLoaded', () => {
    // --- STATE ---
    let isAdminMode = false;

    // --- DOM Elements ---
    const adminBtn = document.getElementById('adminBtn');
    const productGrid = document.getElementById('productGrid');

    // Modals
    const passkeyModal = document.getElementById('passkeyModal');
    const adminModal = document.getElementById('adminModal');
    const buyModal = document.getElementById('buyModal');

    // Forms
    const passkeyForm = document.getElementById('passkeyForm');
    const productForm = document.getElementById('productForm');
    const buyForm = document.getElementById('buyForm');

    // Form Inputs
    const passkeyInput = document.getElementById('passkey');
    const imageUpload = document.getElementById('imageUpload');
    const imagePreview = document.getElementById('imagePreview');

    // Buttons
    const closePasskeyModal = document.getElementById('closePasskeyModal');
    const closeAdminModal = document.getElementById('closeAdminModal');
    const closeBuyModal = document.getElementById('closeBuyModal');

    // Other UI
    const passkeyError = document.getElementById('passkeyError');
    const productInfo = document.getElementById('productInfo');
    const successToast = document.getElementById('successToast');

    // --- HELPER FUNCTIONS ---

    // Function to show/hide modals
    const toggleModal = (modal, show) => {
        if (show) {
            modal.classList.add('visible');
        } else {
            modal.classList.remove('visible');
        }
    };

    // Function to show/hide admin controls (like delete buttons)
    const toggleAdminControls = () => {
        const controls = document.querySelectorAll('.admin-control');
        controls.forEach(control => {
            if (isAdminMode) {
                control.classList.add('visible');
            } else {
                control.classList.remove('visible');
            }
        });
    };

    // Reset the admin form
    const resetAdminForm = () => {
        productForm.reset();
        imagePreview.style.display = 'none';
        imagePreview.src = '';
    };

    // --- EVENT LISTENERS ---

    // Open Passkey Modal
    adminBtn.addEventListener('click', () => {
        toggleModal(passkeyModal, true);
        passkeyInput.focus();
    });

    // Handle Passkey Submission
    passkeyForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (passkeyInput.value === "123") {
            isAdminMode = true;
            toggleAdminControls();
            toggleModal(passkeyModal, false);
            toggleModal(adminModal, true);
            passkeyForm.reset();
            passkeyError.style.display = 'none';
        } else {
            passkeyError.style.display = 'block';
            passkeyModal.querySelector('.modal-content').classList.add('shake');
            setTimeout(() => {
                passkeyModal.querySelector('.modal-content').classList.remove('shake');
            }, 500);
        }
    });

    // Handle Product Form Submission
    productForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('dressName').value;
        const price = document.getElementById('price').value;
        const sizes = document.getElementById('sizes').value.split(',').map(s => s.trim().toUpperCase());
        const description = document.getElementById('description').value;
        const imageUrl = imagePreview.src && imagePreview.style.display !== 'none'
            ? imagePreview.src
            : `https://placehold.co/600x800/f1f1f1/d9534f?text=${encodeURIComponent(name)}`;
        
        const productId = `product-${Date.now()}`;

        const newCard = document.createElement('div');
        newCard.className = 'product-card';
        newCard.dataset.productId = productId;
        
        newCard.innerHTML = `
            <div class="product-image-container">
                <img src="${imageUrl}" alt="${name}" class="product-image">
                <button class="delete-button admin-control visible">&times;</button>
            </div>
            <div class="product-info">
                <h3 class="product-name">${name}</h3>
                <p class="product-price">${price}</p>
                <p class="product-description">${description}</p>
                <div class="product-sizes">
                    ${sizes.map(size => `<span class="size-tag">${size}</span>`).join('')}
                </div>
                <button class="button-primary buy-button">Buy Now</button>
            </div>
        `;
        
        productGrid.appendChild(newCard);
        resetAdminForm();
        toggleModal(adminModal, false);
    });

    // Handle Clicks on the Product Grid (for Buy and Delete)
    productGrid.addEventListener('click', (e) => {
        const target = e.target;

        // --- Buy Button Logic ---
        if (target.classList.contains('buy-button')) {
            const card = target.closest('.product-card');
            const name = card.querySelector('.product-name').textContent;
            const price = card.querySelector('.product-price').textContent;
            
            productInfo.innerHTML = `
                <p class="product-name">${name}</p>
                <p class="product-price">${price}</p>
            `;
            toggleModal(buyModal, true);
        }

        // --- Delete Button Logic ---
        if (target.classList.contains('delete-button')) {
            const card = target.closest('.product-card');
            if (card) {
                card.style.transition = 'opacity 0.3s ease';
                card.style.opacity = '0';
                setTimeout(() => card.remove(), 300);
            }
        }
    });

    // Handle Buy Form Submission
    buyForm.addEventListener('submit', (e) => {
        e.preventDefault();
        console.log('New Order Placed:', {
            product: productInfo.innerText.replace('\\n', ' - '),
            customer: document.getElementById('customerName').value,
            phone: document.getElementById('phone').value,
            address: document.getElementById('address').value,
        });
        
        toggleModal(buyModal, false);
        buyForm.reset();
        
        successToast.classList.add('visible');
        setTimeout(() => {
            successToast.classList.remove('visible');
        }, 3000);
    });

    // Image Preview
    imageUpload.addEventListener('change', () => {
        const file = imageUpload.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                imagePreview.src = event.target.result;
                imagePreview.style.display = 'block';
            };
            reader.readAsDataURL(file);
        }
    });

    // --- Close Modal Listeners ---
    closePasskeyModal.addEventListener('click', () => toggleModal(passkeyModal, false));
    closeAdminModal.addEventListener('click', () => {
        toggleModal(adminModal, false);
        resetAdminForm();
    });
    closeBuyModal.addEventListener('click', () => toggleModal(buyModal, false));

    // Close modals by clicking on the backdrop
    [passkeyModal, adminModal, buyModal].forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                toggleModal(modal, false);
                if (modal === adminModal) resetAdminForm();
            }
        });
    });
});

