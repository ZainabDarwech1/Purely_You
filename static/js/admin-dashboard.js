document.addEventListener('DOMContentLoaded', function () {
    const navLinks = document.querySelectorAll('.nav-links a');
    navLinks.forEach(link => {
        const href = link.getAttribute('href');

        // For in-page links like #header, add scroll + active class
        if (href && href.startsWith('#')) {
            link.addEventListener('click', function (e) {
                e.preventDefault();
                navLinks.forEach(item => item.classList.remove('active'));
                this.classList.add('active');

                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            });
        }

        // For regular links (like /logout), allow normal behavior
        else {
            link.addEventListener('click', function () {
                // Remove active class just for styling if needed
                navLinks.forEach(item => item.classList.remove('active'));
                this.classList.add('active');
                // Don’t preventDefault here — let browser go to /logout
            });
        }
    });

    //Fetch dashboard stats
    function fetchDashboardStats() {
        console.log('Fetching dashboard statistics...');
    }

    fetchDashboardStats();
});
