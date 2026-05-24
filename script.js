// 1. DARK MODE SYSTEM
const darkBtn = document.getElementById("darkBtn");
darkBtn.addEventListener("click", () => {
  document.body.classList.toggle("light");
  darkBtn.innerHTML = document.body.classList.contains("light") ? "☀️" : "🌙";
});

// 2. CONTACT FORM SYSTEM
const contactForm = document.getElementById("contactForm");
contactForm.addEventListener("submit", function(e){
  e.preventDefault();
  alert("Message Sent Successfully!");
  contactForm.reset();
});

// 3. FOOD FILTERING SYSTEM
const filterButtons = document.querySelectorAll(".filter-btn");
const foodCards = document.querySelectorAll(".card");

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    document.querySelector(".filter-btn.active").classList.remove("active");
    button.classList.add("active");

    const category = button.getAttribute("data-category");

    foodCards.forEach(card => {
      const foodType = card.getAttribute("data-food");
      
      if (category === "all" || foodType === category) {
        card.style.display = "block";
      } else {
        card.style.display = "none";
      }
    });
  });
});

// 4. COMPLETE CART & TELEGRAM SYSTEM
let cart = {}; 

const cartCountEl = document.getElementById("cartCount");
const cartTotalEl = document.getElementById("cartTotal");
const cartSummaryEl = document.getElementById("cartSummary");
const orderModal = document.getElementById("orderModal");
const closeModal = document.getElementById("closeModal");
const orderBtn = document.querySelector(".order-btn");
const cartBar = document.getElementById("cartBar");
const telegramOrderForm = document.getElementById("telegramOrderForm");

// إضافة منتج للسلة عند الضغط على الـ + تحت الكروت
document.querySelectorAll(".add-to-cart-btn").forEach(button => {
  button.addEventListener("click", (e) => {
    e.stopPropagation(); 
    const name = button.getAttribute("data-name");
    const price = parseFloat(button.getAttribute("data-price"));

    if (cart[name]) {
      cart[name].quantity += 1;
    } else {
      cart[name] = { price: price, quantity: 1 };
    }
    updateCart();
  });
});

// تحديث حسابات وشكل السلة ديناميكياً
function updateCart() {
  let totalCount = 0;
  let totalPrice = 0;
  let summaryHTML = "";

  const keys = Object.keys(cart);

  if (keys.length === 0) {
    summaryHTML = "Your cart is empty.";
    telegramOrderForm.style.display = "none"; 
  } else {
    summaryHTML = `<div style="margin-bottom:15px;">`;
    keys.forEach(name => {
      const item = cart[name];
      const itemTotal = item.price * item.quantity;
      totalCount += item.quantity;
      totalPrice += itemTotal;

      summaryHTML += `
        <div class="cart-item">
          <div>
            <strong>${name}</strong><br>
            <span style="color:#ff3c00;">$${item.price}</span>
          </div>
          <div>
            <button class="qty-btn dec-btn" data-name="${name}">-</button>
            <span>${item.quantity}</span>
            <button class="qty-btn ins-btn" data-name="${name}">+</button>
            <button class="delete-btn" style="margin-left:10px;" data-name="${name}">🗑️</button>
          </div>
        </div>
      `;
    });
    
    summaryHTML += `
      </div>
      <h4 style="text-align:right; margin:15px 0;">Total: <span style="color:#ff3c00;">$${totalPrice.toFixed(2)}</span></h4>
      <button class="checkout-btn" id="checkoutBtn">Proceed to Checkout 💳</button>
    `;
  }

  cartCountEl.innerText = totalCount;
  cartTotalEl.innerText = totalPrice.toFixed(2);
  cartSummaryEl.innerHTML = summaryHTML;

  // تفريغ السلة فور الضغط على Checkout
  const checkoutBtn = document.getElementById("checkoutBtn");
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
      telegramOrderForm.style.display = "block"; 
      checkoutBtn.style.display = "none";        
      
      cart = {}; 
      updateCart(); 
    });
  }
}

// التحكم بالأزرار اللي جوه السلة (+ , - , مسح)
cartSummaryEl.addEventListener("click", (e) => {
  const name = e.target.getAttribute("data-name");
  if (!name) return;

  if (e.target.classList.contains("ins-btn")) {
    cart[name].quantity += 1;
  } 
  else if (e.target.classList.contains("dec-btn")) {
    cart[name].quantity -= 1;
    if (cart[name].quantity <= 0) {
      delete cart[name];
    }
  } 
  else if (e.target.classList.contains("delete-btn")) {
    delete cart[name];
  }
  
  updateCart();
});

// فتح وقفل الـ Modal
const openCart = () => { 
  orderModal.style.display = "flex"; 
  updateCart(); 
};

orderBtn.addEventListener("click", openCart);
cartBar.addEventListener("click", openCart);

closeModal.addEventListener("click", () => { 
  orderModal.style.display = "none"; 
});

window.addEventListener("click", (e) => {
  if (e.target === orderModal) {
    orderModal.style.display = "none";
  }
});

// إرسال البيانات النهائية لتليجرام
telegramOrderForm.addEventListener("submit", function(e) {
  e.preventDefault();

  const telegramToken = "YOUR_BOT_TOKEN_HERE"; 
  const chatId = "YOUR_CHAT_ID_HERE";       

  const name = document.getElementById("customerName").value;
  const phone = document.getElementById("customerPhone").value;
  const address = document.getElementById("customerAddress").value;

  let mealsList = "";
  let total = 0;
  
  Object.keys(cart).forEach((itemName) => {
    const item = cart[itemName];
    mealsList += `- ${itemName} x${item.quantity} ($${(item.price * item.quantity).toFixed(2)})\n`;
    total += item.price * item.quantity;
  });

  const message = `🔔 *New Order Via Urban Bites!*\n\n👤 *Customer:* ${name}\n📞 *Phone:* ${phone}\n📍 *Address:* ${address}\n\n🍔 *Items:*\n${mealsList}\n💰 *Total Price:* $${total.toFixed(2)}`;
  const url = `https://api.telegram.org/bot${telegramToken}/sendMessage`;

  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text: message, parse_mode: "Markdown" })
  })
  .then(response => {
    if(response.ok) {
      alert("Order Received on Telegram! 🚀");
      cart = {};
      updateCart();
      orderModal.style.display = "none";
      telegramOrderForm.reset();
    } else {
      alert("Error sending order. Check Token/ID.");
    }
  })
  .catch(() => alert("Connection error."));
});