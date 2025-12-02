(() => {
    const initProducts = () => {
        document.querySelectorAll('.product').forEach(product => {
            const increaseBtn = product.querySelector('.increase-btn');
            const decreaseBtn = product.querySelector('.decrease-btn');
            const quantitySpan = product.querySelector('.quantity');
            const buyBtn = product.querySelector('.buy-btn');
            const wishlistIcon = product.querySelector('.wishlist-icon');
            const ratingStars = product.querySelectorAll('.rating-stars i');

            // ✅ Quantity controls (unchanged)
            [increaseBtn, decreaseBtn].forEach(btn => {
                btn?.addEventListener('click', function (e) {
                    e.stopPropagation();
                    let val = parseInt(quantitySpan.textContent);
                    if (btn === increaseBtn && val < 99) val++;
                    if (btn === decreaseBtn && val > 1) val--;
                    quantitySpan.textContent = val;
                });
            });

            // ⭐ Wishlist toggle (REPLACED LOCAL STORAGE WITH BACKEND)
            wishlistIcon?.addEventListener('click', function (e) {
                e.stopPropagation();
                this.classList.toggle('active');
                const title = product.querySelector('.title').textContent.trim();

                // 🔴 OLD LOCAL STORAGE METHOD (REMOVED)
                /*
                let wishlist = localStorage.getItem('wishlist')?.split('||') || [];
                if (this.classList.contains('active')) {
                    if (!wishlist.includes(title)) wishlist.push(title);
                } else {
                    wishlist = wishlist.filter(item => item !== title);
                }
                localStorage.setItem('wishlist', wishlist.join('||'));
                */

                // ✅ NEW: Send Wishlist Toggle to Backend
                fetch('/wishlist-toggle', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ title, action: this.classList.contains('active') ? 'add' : 'remove' })
                })
                .then(response => response.json())
                .then(data => console.log(data))
                .catch(error => console.error('Error:', error));
            });
// ⭐ Decorative Rating System (Frontend Only)
ratingStars?.forEach((star, index) => {
    star.addEventListener('click', function (e) {
        e.stopPropagation();

        // Remove active from all
        ratingStars.forEach(s => s.classList.remove('active'));

        // Add active to selected and previous stars
        for (let i = 0; i <= index; i++) {
            ratingStars[i].classList.add('active');
        }
    });
});


            // ✅ Add to Cart (Backend Integration)
            buyBtn?.addEventListener('click', function (e) {
                e.stopPropagation();

                const title = product.querySelector('.title').textContent.trim();
                const price = parseFloat(product.querySelector('.price').textContent.replace('$', ''));
                const quantity = parseInt(quantitySpan.textContent);
                fetch('/add_to_cart', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ title, price, quantity })
                })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        alert(`${title} (x${quantity}) added to cart!`);
                    } else {
                        alert(data.message || 'Failed to add item. Please log in.');
                    }
                })
                .catch(error => {
                    console.error('Error:', error);
                    alert('Error adding to cart.');
                });
            });
        });
    };

    const initSwiper = () => {
        if (typeof Swiper !== "undefined") {
            new Swiper(".mySwiper", {
                pagination: {
                    el: ".swiper-pagination",
                    clickable: true,
                },
                slidesPerView: 1,
                spaceBetween: 50,
                breakpoints: {
                    599: {
                        slidesPerView: 3,
                    }
                }
            });
        }
    };

    // ✅ Search Products (Unchanged)
    window.searchProduct = function (event) {
        if (event.key === "Enter" || event.type === "click") {
            const query = document.getElementById("search-box").value.trim().toLowerCase();
            if (!query) return;

            let found = false;
            document.querySelectorAll('.product').forEach(product => {
                const title = product.querySelector('.title').textContent.toLowerCase();
                product.classList.remove('highlight');

                if (title.includes(query)) {
                    product.scrollIntoView({ behavior: "smooth", block: "center" });
                    product.classList.add('highlight');
                    found = true;
                }
            });

            if (!found) alert("No products found matching your search.");
        }
    };

    // ✅ Sorting (Unchanged)
    window.sortProducts = function () {
        const container = document.querySelector(".product-container");
        if (!container) return;

        const products = Array.from(container.children);
        const isAscending = !container.dataset.sorted || container.dataset.sorted === "desc";

        products.sort((a, b) => {
            const priceA = parseFloat(a.querySelector('.price').textContent.replace("$", ""));
            const priceB = parseFloat(b.querySelector('.price').textContent.replace("$", ""));
            return isAscending ? priceA - priceB : priceB - priceA;
        });

        container.innerHTML = "";
        products.forEach(product => container.appendChild(product));
        container.dataset.sorted = isAscending ? "asc" : "desc";
    };

    document.addEventListener('DOMContentLoaded', () => {
        initProducts();
        initSwiper();
        AOS?.init?.();

        // 🔴 OLD LOCAL STORAGE METHOD (REMOVED)
        // Load saved ratings (now pulled from backend)
        /*
        document.querySelectorAll('.product').forEach(product => {
            const title = product.querySelector('.title').textContent.trim();
            const rating = localStorage.getItem(`rating_${title}`);
            if (rating) {
                product.querySelectorAll('.rating-stars i').forEach((star, index) => {
                    star.classList.toggle('active', index < rating);
                });
            }
        });
        */

        // ✅ NEW: Load ratings from Backend
        fetch('/get-ratings')
        .then(response => response.json())
        .then(ratings => {
            ratings.forEach(({ productTitle, rating }) => {
                const product = document.querySelector(`.product[data-title="${productTitle}"]`);
                if (product) {
                    product.querySelectorAll('.rating-stars i').forEach((star, index) => {
                        star.classList.toggle('active', index < rating);
                    });
                }
            });
        })
        .catch(error => console.error('Error fetching ratings:', error));
    });
})();


function toggleSearch() {
    const searchBox = document.getElementById("search-box");
    if (searchBox.style.display === "none" || !searchBox.style.display) {
        searchBox.style.display = "inline-block";
        searchBox.focus();
    } else {
        searchBox.style.display = "none";
    }
}

document.addEventListener('DOMContentLoaded', function () {
    // Automatically detect which page we're on
    const container = document.querySelector('.product-container');
    if (!container) return;

    let category = "";

    if (window.location.pathname.includes("skin")) {
        category = "skin";
    } else if (window.location.pathname.includes("hair")) {
        category = "hair";
    } else if (window.location.pathname.includes("makeup")) {
        category = "makeup";
    }

    if (category !== "") {
        fetch(`/api/products?category=${category}`)
            .then(response => response.json())
            .then(products => {
                container.innerHTML = "";

                products.forEach(product => {
                    container.innerHTML += `
                    <div class="product" onclick="this.classList.toggle('flipped')">
                        <div class="product-inner">
                            <div class="product-front">
                                <img src="/static/${product.image}" alt="${product.name}">
                                <i class="fa-solid fa-heart wishlist-icon"></i>
                                <h4 class="title">${product.name}</h4>
                                <span class="price">$${parseFloat(product.price).toFixed(2)}</span>
                            </div>
                            <div class="product-back">
                                <p>${product.description}</p>
                                <i class="fa-solid fa-cart-plus buy-btn"></i>
                                <div class="rating-stars">
                                    <i class="fa-solid fa-star"></i>
                                    <i class="fa-solid fa-star"></i>
                                    <i class="fa-solid fa-star"></i>
                                    <i class="fa-solid fa-star"></i>
                                </div>
                                <div class="quantity-controls">
                                    <button class="decrease-btn">−</button>
                                    <span class="quantity">1</span>
                                    <button class="increase-btn">+</button>
                                </div>
                            </div>
                        </div>
                    </div>`;
                });
            });
    }
});
