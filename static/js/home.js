// Horizontal scrolling in home
const scrollContainer = document.querySelector('.scroll-content');
const leftBtn = document.querySelector('.left-btn');
const rightBtn = document.querySelector('.right-btn');
const scrollStep = 200; // this is based on image size

leftBtn.addEventListener('click', () => {
    scrollContainer.scrollBy({ left: -scrollStep, behavior: 'smooth' });
});
rightBtn.addEventListener('click', () => {
    scrollContainer.scrollBy({ left: scrollStep, behavior: 'smooth' });
});

// Chatbot functionality
function toggleChatbot() {
    const chatbot = document.getElementById('chatbot-window');
    chatbot.style.display = chatbot.style.display === 'block' ? 'none' : 'block';
}

function sendMessage() {
    const input = document.getElementById('chatbot-input');
    const message = input.value.trim();
    if (!message) return;

    const messagesDiv = document.getElementById('chatbot-messages');
    messagesDiv.innerHTML += `<div><strong>You:</strong> ${message}</div>`;

    let response = "❔ Sorry, I didn't understand. Please contact us for more help!";
    const msg = message.toLowerCase();

    if (msg.includes("shipping")) {
        response = "🚚 Free shipping for orders above $50! and worldwide shipping available";
    } else if (msg.includes("return")) {
        response = "🔄 You can return products within 14 days, otherwise we are sorry.";
    } else if (msg.includes("appointment")) {
        response = " Book dermatologist appointments from the 'Book' button on their profiles for online consultation.";
    } else if (msg.includes("branch") || msg.includes("location")) {
        response = "📍 Our branches are located in Beirut, forn shbek, and ashrafieh!";
    } else if (msg.includes("payment") || msg.includes("currency")) {
        response = " We accept Dollar, Euro, and Lebanese Lira (L.L) when delivery!";
    } else if (msg.includes("hi") || msg.includes("hello")) {
        response = "Welcome, how can I help you?";
    } else if (msg.includes("long") || msg.includes("order")) {
        response = "In Lebanon within 2 days, worldwide 15 days";
    } else if (msg.includes("boycot") || msg.includes("israel") || msg.includes("gaza") || msg.includes("palestine")) {
        response = "Of course, we DO NOT support killers!";
    } else if (msg.includes("results")) {
        response = "You will see results after 2 weeks of using them";
    } else if (msg.includes("zainab")) {
        response = "Who doesn't love her?!!!";
    } else if (msg.includes("men")) {
        response = "Yes, of course, it is for both genders";
    }

    messagesDiv.innerHTML += `<div><strong>Purely You Bot:</strong> ${response}</div>`;
    messagesDiv.scrollTop = messagesDiv.scrollHeight; // Scroll to the latest message
    input.value = "";
}

document.getElementById("chatbot-input").addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
        sendMessage();
    }
});

// Appointment Booking (REPLACED LOCAL STORAGE WITH BACKEND)
function handleAppointment(event, doctorName) {
    event.preventDefault();
    const date = event.target.querySelector('input[name="appointmentDate"]').value;

    if (new Date(date) < new Date()) {
        alert("⚠️ You can't book an appointment in the past.");
        return;
    }

    // 🔴 OLD LOCAL STORAGE METHOD (REMOVED)
    /*
    const existingAppointment = localStorage.getItem('appointment');
    if(existingAppointment && existingAppointment.includes(doctorName) && existingAppointment.includes(date)){
        alert(`You already have an appointment with Dr. ${doctorName}`);
        return;
    }
    localStorage.setItem('appointment', appointmentInfo);
    */

    // NEW: Send Appointment Request to Backend
    fetch('/book-appointment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ doctorName, date })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('✅ Appointment booked successfully!');
        } else {
            alert(data.message || 'Failed to book appointment.');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert('Error booking appointment.');
    });
}

function addSpecial(type) {
    let product;
    if (type === 'skincare') {
        product = { title: "Skincare Routine Package", price: 25.0 };
    } else if (type === 'haircare') {
        product = { title: "Haircare Routine Package", price: 30.0 };
    } else {
        alert("Unknown product type");
        return;
    }

    fetch("/add_to_cart", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(product)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert("🛒 Added to cart!");
        } else {
            alert("❌ Failed to add to cart: " + (data.message || ""));
        }
    })
    .catch(error => {
        console.error("Error adding to cart:", error);
        alert("❌ Error adding to cart.");
    });
}
