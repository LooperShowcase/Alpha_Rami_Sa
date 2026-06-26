(() => {
    const root = document.documentElement;
    const loader = document.getElementById('pageLoader');
    const themeToggle = document.getElementById('themeToggle');
    const themeText = themeToggle?.querySelector('.theme-toggle-text');
    const navToggle = document.querySelector('.nav-toggle');
    const navLinks = document.getElementById('primaryNav');
    const scrollTop = document.getElementById('scrollTop');

    const storedTheme = localStorage.getItem('theme');
    const preferredTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    setTheme(storedTheme || preferredTheme, false);

    function setTheme(theme, save = true) {
        root.dataset.theme = theme;
        if (themeText) {
            themeText.textContent = theme === 'dark' ? 'Light' : 'Dark';
        }
        if (save) {
            localStorage.setItem('theme', theme);
        }
    }

    themeToggle?.addEventListener('click', () => {
        setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    });

    navToggle?.addEventListener('click', () => {
        const isOpen = navLinks?.classList.toggle('is-open');
        navToggle.setAttribute('aria-expanded', String(Boolean(isOpen)));
        document.body.classList.toggle('nav-open', Boolean(isOpen));
    });

    navLinks?.addEventListener('click', (event) => {
        if (event.target.closest('a')) {
            navLinks.classList.remove('is-open');
            navToggle?.setAttribute('aria-expanded', 'false');
            document.body.classList.remove('nav-open');
        }
    });

    window.addEventListener('load', () => {
        window.setTimeout(() => loader?.classList.add('is-hidden'), 250);
    });
    window.setTimeout(() => loader?.classList.add('is-hidden'), 1200);

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.14 });

    document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
        });
    }, { threshold: 0.45 });

    document.querySelectorAll('[data-counter]').forEach((counter) => counterObserver.observe(counter));

    function animateCounter(element) {
        const target = Number(element.dataset.target || 0);
        const duration = 1200;
        const start = performance.now();
        const formatter = new Intl.NumberFormat('en-US');

        function update(now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            element.textContent = formatter.format(Math.round(target * eased));
            if (progress < 1) requestAnimationFrame(update);
        }

        requestAnimationFrame(update);
    }

    const searchInput = document.querySelector('[data-car-search]');
    const filters = document.querySelectorAll('[data-filter]');
    const cards = [...document.querySelectorAll('[data-car-card]')];
    const noResults = document.querySelector('[data-no-results]');

    function filterCars() {
        const query = (searchInput?.value || '').trim().toLowerCase();
        const activeFilters = Object.fromEntries([...filters].map((filter) => [filter.dataset.filter, filter.value.toLowerCase()]));
        let visibleCount = 0;

        cards.forEach((card) => {
            const haystack = [card.dataset.name, card.dataset.manufacturer, card.dataset.country, card.dataset.hp, card.dataset.year, card.dataset.fuel].join(' ');
            const matchesSearch = !query || haystack.includes(query);
            const matchesBrand = !activeFilters.manufacturer || card.dataset.manufacturer.includes(activeFilters.manufacturer);
            const matchesCountry = !activeFilters.country || card.dataset.country.includes(activeFilters.country);
            const matchesHp = Number(card.dataset.hp) >= Number(activeFilters.hp || 0);
            const matchesPrice = Number(card.dataset.price) <= Number(activeFilters.price || 99999999);
            const matchesFuel = !activeFilters.fuel || card.dataset.fuel.includes(activeFilters.fuel);
            const matchesTransmission = !activeFilters.transmission || card.dataset.transmission.includes(activeFilters.transmission);
            const matchesBody = !activeFilters.body || card.dataset.body.includes(activeFilters.body);
            const isVisible = matchesSearch && matchesBrand && matchesCountry && matchesHp && matchesPrice && matchesFuel && matchesTransmission && matchesBody;

            card.classList.toggle('is-hidden', !isVisible);
            if (isVisible) visibleCount += 1;
        });

        if (noResults) {
            noResults.hidden = visibleCount !== 0;
        }
    }

    searchInput?.addEventListener('input', filterCars);
    filters.forEach((filter) => filter.addEventListener('change', filterCars));

    document.querySelectorAll('.faq-item button').forEach((button) => {
        button.addEventListener('click', () => {
            const item = button.closest('.faq-item');
            const isOpen = item.classList.toggle('is-open');
            button.setAttribute('aria-expanded', String(isOpen));
        });
    });

    function updateScrollButton() {
        scrollTop?.classList.toggle('is-visible', window.scrollY > 500);
    }

    window.addEventListener('scroll', updateScrollButton, { passive: true });
    updateScrollButton();

    scrollTop?.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
})();
