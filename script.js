console.log("URBANIX JavaScript is working!");

// =====================================
// PERSISTENT SHOPPING CART
// =====================================

let cart = JSON.parse(localStorage.getItem("urbanixCart")) || [];

// Remove broken items saved by the old shop buttons
cart = cart.filter(item => item.name && Number.isFinite(item.price));

function saveCart() {
    localStorage.setItem("urbanixCart", JSON.stringify(cart));
}

// Update bag count
function updateCartCount() {
    const totalQuantity = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    const bagLink = document.getElementById("cart-count");

    if (bagLink) {
        bagLink.textContent = `Bag (${totalQuantity})`;
    }
}

// Add product to cart
function addProduct(product) {
    const existingItem = cart.find(item =>
        item.name === product.name &&
        item.size === product.size
    );

    if (existingItem) {
        existingItem.quantity += product.quantity;
    } else {
        cart.push(product);
    }

    saveCart();
    updateCartCount();

    alert(`${product.name} added to your bag!`);
}

// =====================================
// HOME AND SHOP - ADD TO CART
// =====================================

document.querySelectorAll(".add-cart").forEach(button => {
    button.addEventListener("click", () => {
        addProduct({
            name: button.dataset.name,
            price: Number(button.dataset.price),
            image: button.dataset.image || "images/tshirt.jpg",
            size: "Standard",
            quantity: 1
        });
    });
});

// =====================================
// PRODUCT PAGE - SIZE SELECTION
// =====================================

const sizeButtons = document.querySelectorAll(".size-option");
const selectedSizeText = document.getElementById("selected-size");

let selectedSize = "";

sizeButtons.forEach(button => {
    button.addEventListener("click", () => {

        sizeButtons.forEach(option => {
            option.classList.remove("selected");
        });

        button.classList.add("selected");
        selectedSize = button.textContent.trim();

        if (selectedSizeText) {
            selectedSizeText.textContent =
                `Selected size: ${selectedSize}`;
        }
    });
});

// =====================================
// PRODUCT PAGE - ADD TO CART
// =====================================

const productAddButton = document.getElementById("product-add-button");

if (productAddButton) {
    productAddButton.addEventListener("click", () => {

        if (!selectedSize) {
            alert("Please select a size first.");
            return;
        }

        const quantityInput = document.getElementById("quantity");
        let quantity = parseInt(quantityInput.value, 10);

        if (isNaN(quantity) || quantity < 1) {
            quantity = 1;
            quantityInput.value = 1;
        }

        addProduct({
            name: productAddButton.dataset.name,
            price: Number(productAddButton.dataset.price),
            image: productAddButton.dataset.image || "images/tshirt.jpg",
            size: selectedSize,
            quantity: quantity
        });
    });
}

// =====================================
// CART PAGE - DISPLAY PRODUCTS
// =====================================

const cartItemsContainer =
    document.getElementById("cart-items-container");

function renderCart() {

    if (!cartItemsContainer) return;

    cartItemsContainer.innerHTML = "";

    let subtotal = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <p class="empty-cart">
                Your cart is currently empty.
            </p>
        `;
    }

    cart.forEach((item, index) => {

        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;

        const cartItem = document.createElement("div");
        cartItem.className = "cart-item";

        cartItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}">

            <div class="cart-product-info">
                <h3>${item.name}</h3>
                <p>Size: ${item.size}</p>

                <button class="remove-item" data-index="${index}" type="button">
                    REMOVE
                </button>
            </div>

            <p>$${item.price.toFixed(2)}</p>

            <input
                type="number"
                class="cart-quantity"
                min="1"
                step="1"
                value="${item.quantity}"
                data-index="${index}"
            >

            <p class="item-total">$${itemTotal.toFixed(2)}</p>
        `;

        cartItemsContainer.appendChild(cartItem);
    });

    const subtotalElement = document.getElementById("cart-subtotal");
    const totalElement = document.getElementById("cart-total");

    if (subtotalElement) {
        subtotalElement.textContent = `$${subtotal.toFixed(2)}`;
    }

    if (totalElement) {
        totalElement.textContent = `$${subtotal.toFixed(2)}`;
    }

    updateCartCount();
}

// =====================================
// CART PAGE - QUANTITY AND REMOVE
// =====================================

if (cartItemsContainer) {

    cartItemsContainer.addEventListener("change", event => {

        if (event.target.classList.contains("cart-quantity")) {

            const index = Number(event.target.dataset.index);
            let quantity = parseInt(event.target.value, 10);

            if (isNaN(quantity) || quantity < 1) {
                quantity = 1;
            }

            cart[index].quantity = quantity;

            saveCart();
            renderCart();
        }
    });

    cartItemsContainer.addEventListener("click", event => {

        if (event.target.classList.contains("remove-item")) {

            const index = Number(event.target.dataset.index);

            cart.splice(index, 1);

            saveCart();
            renderCart();
        }
    });
}

updateCartCount();
renderCart();

// =====================================
// SCROLL REVEAL ANIMATIONS
// =====================================

function initializeScrollReveal() {

    const revealElements =
        document.querySelectorAll(".scroll-reveal");

    document.documentElement.classList.add("js-enabled");

    if (!("IntersectionObserver" in window)) {
        revealElements.forEach(element => {
            element.classList.add("is-visible");
        });
        return;
    }

    const revealObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.1 }
    );

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeScrollReveal);
} else {
    initializeScrollReveal();
}



const filterLinks = document.querySelectorAll("[data-filter]");
const shopCards = document.querySelectorAll(".shop-products .product-card");
const productCount = document.getElementById("product-count");
const priceRange = document.getElementById("price-range");
const priceLabel = document.getElementById("price-label");

let selectedCategory = "all";

function filterProducts() {
    const maxPrice = Number(priceRange.value);
    let count = 0;

    shopCards.forEach(card => {
        const price = Number(card.querySelector(".add-cart").dataset.price);
        const categoryMatch = selectedCategory === "all" ||
            card.dataset.category === selectedCategory;
        const show = categoryMatch && price <= maxPrice;

        card.hidden = !show;
        if (show) count++;
    });

    priceLabel.textContent = `$0 — $${maxPrice}`;
    productCount.textContent =
        `Showing ${count} product${count === 1 ? "" : "s"}`;
}

if (priceRange) {
    filterLinks.forEach(link => {
        link.addEventListener("click", event => {
            event.preventDefault();
            selectedCategory = link.dataset.filter;
            filterProducts();
        });
    });

    priceRange.addEventListener("input", filterProducts);
}



const sortSelect = document.getElementById("sort-products");
const productGrid = document.querySelector(".shop-products .product-grid");

function getPrice(card) {
    return Number(card.querySelector(".add-cart").dataset.price);
}

if (sortSelect) {
    sortSelect.addEventListener("change", () => {
        const sorted = Array.from(shopCards);

        if (sortSelect.value === "low") {
            sorted.sort((a, b) => getPrice(a) - getPrice(b));
        } else if (sortSelect.value === "high") {
            sorted.sort((a, b) => getPrice(b) - getPrice(a));
        } else if (sortSelect.value === "newest") {
            sorted.reverse();
        }

        sorted.forEach(card => productGrid.appendChild(card));
    });
}



const checkoutButton = document.querySelector(".checkout-button");

if (checkoutButton) {
    checkoutButton.addEventListener("click", () => {
        if (cart.length === 0) {
            alert("Your cart is empty.");
            return;
        }

        alert("Thank you! This is a demo order, no payment was taken.");

        cart = [];
        saveCart();
        renderCart();
    });
}




const contactForm = document.getElementById("contact-form");

if (contactForm) {
    contactForm.addEventListener("submit", event => {
        event.preventDefault();
        alert("Thank you! This is a demo, so your message was not sent.");
        contactForm.reset();
    });
}




const hero = document.querySelector(".hero");
const arrows = document.querySelectorAll(".hero-arrows button");
const slideNumber = document.getElementById("slide-number");

let slide = 1;

function showSlide(step) {
    slide = (slide - 1 + step + 3) % 3 + 1;

    hero.classList.remove("slide-2", "slide-3");
    if (slide > 1) hero.classList.add(`slide-${slide}`);

    slideNumber.textContent = `0${slide} / 03`;
}

if (hero && slideNumber) {
    arrows[0].addEventListener("click", () => showSlide(-1));
    arrows[1].addEventListener("click", () => showSlide(1));
}


const siteHeader = document.querySelector(".hero-header, .navbar");

if (siteHeader) {
    const burger = document.createElement("button");
    burger.type = "button";
    burger.className = "hamburger";
    burger.setAttribute("aria-label", "Menu");
    burger.setAttribute("aria-expanded", "false");
    burger.innerHTML = "<span></span><span></span><span></span>";
    siteHeader.appendChild(burger);

    burger.addEventListener("click", () => {
        const isOpen = siteHeader.classList.toggle("menu-open");
        burger.setAttribute("aria-expanded", isOpen);
    });
}


const urlCategory = new URLSearchParams(window.location.search).get("category");

if (urlCategory && priceRange) {
    selectedCategory = urlCategory;
    filterProducts();
}



// Open a product when its photo is tapped
document.querySelectorAll(".product-image img").forEach(img => {
    img.style.cursor = "pointer";

    img.addEventListener("click", event => {
        event.preventDefault();
        const item = img.getAttribute("src").split("/").pop().split(".")[0];
        window.location.href = `product.html?item=${item}`;
    });
});

// Show the chosen product on product.html
const products = {
    hoodie: { name: "Oversized Hoodie", price: 45,
        text: "A relaxed hoodie for easy, everyday comfort.",
        sizes: ["S", "M", "L", "XL"] },
    sneakers: { name: "Urban Sneakers", price: 65,
        text: "Clean sneakers that go with any outfit.",
        sizes: ["7", "8", "9", "10"] },
    watch: { name: "Classic Wristwatch", price: 55,
        text: "A simple, timeless watch for daily wear.",
        sizes: ["One Size"] }
};

const itemKey = new URLSearchParams(window.location.search).get("item");
const chosen = products[itemKey];

if (chosen && productAddButton) {
    const photo = document.querySelector(".detail-image img");
    photo.src = `images/${itemKey}.jpg`;
    photo.alt = chosen.name;

    document.title = `${chosen.name} | URBANIX`;
    document.querySelector(".detail-info h1").textContent = chosen.name;
    document.querySelector(".detail-price").textContent = `$${chosen.price.toFixed(2)}`;
    document.querySelector(".detail-description").textContent = chosen.text;

    productAddButton.dataset.name = chosen.name;
    productAddButton.dataset.price = chosen.price;
    productAddButton.dataset.image = `images/${itemKey}.jpg`;

    sizeButtons.forEach((button, i) => {
        button.hidden = !chosen.sizes[i];
        button.textContent = chosen.sizes[i] || "";
        button.style.width = "auto";
        button.style.minWidth = "45px";
        button.style.padding = "0 10px";
    });
}