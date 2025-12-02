document.addEventListener('DOMContentLoaded', function () {
    // 🔴 OLD LOCAL STORAGE METHOD
    /*
    const username = localStorage.getItem('username');
    const email = localStorage.getItem('email');
    if (username) document.getElementById('profileName').textContent = username;
    if (email) document.getElementById('profileEmail').textContent = email;
    */
    // 🔴 OLD LOCAL STORAGE METHOD
    /*
    const skinResult = localStorage.getItem('skinResult');
    const hairResult = localStorage.getItem('hairResult');
    document.getElementById('skinResult').textContent = skinResult || 'No test taken yet.';
    document.getElementById('hairResult').textContent = hairResult || 'No test taken yet.';
    */

    // ✅ Fetch Appointment Details from Backend
    fetch('/get-appointment')
    .then(response => response.json())
    .then(data => {
        const appointmentInfo = document.getElementById('appointmentInfo');
        if (typeof data.appointment === 'string') {
            appointmentInfo.textContent = data.appointment;
        } else if (data.appointment) {
            appointmentInfo.textContent = `Doctor: ${data.appointment.doctor_name}, Date: ${data.appointment.date}`;
        } else {
            appointmentInfo.textContent = 'No appointments booked yet.';
        }
    })
    .catch(error => console.error("Error fetching appointments:", error));


    // 🔴 OLD LOCAL STORAGE METHOD (REMOVED)
    /*
    const appointment = localStorage.getItem('appointment');
    document.getElementById('appointmentInfo').textContent = appointment || 'No appointments booked yet.';
    */
});

const uploadInput = document.getElementById('uploadProfilePic');
const profileImage = document.getElementById('userProfileImage');

uploadInput.addEventListener('change', function () {
    const file = this.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function (e) {
            profileImage.src = e.target.result;

            // ✅ NEW: Upload Image to Backend Instead of Local Storage
            fetch('/upload-profile-image', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ imageData: e.target.result })
            })
            .catch(error => console.error("Error uploading profile image:", error));
        };
        reader.readAsDataURL(file);
    }
});

// 🔴 OLD LOCAL STORAGE METHOD (REMOVED)
/*
localStorage.setItem('profileImage', e.target.result);
*/

// ✅ Fetch Saved Profile Image from Backend Instead of Local Storage
window.addEventListener('load', function () {
    fetch('/get-profile-image')
        .then(response => response.json())
        .then(data => {
            if (data.profileImage) {
                profileImage.src = data.profileImage;
            }
        })
        .catch(error => console.error("Error fetching profile image:", error));
});

// 🔴 OLD LOCAL STORAGE METHOD (REMOVED)
//const savedImage = localStorage.getItem('profileImage');
//if (savedImage) {
//    profileImage.src = savedImage;

//}
