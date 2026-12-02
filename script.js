/* --- SHARED ACTIVE CARD & DOT HELPERS --- */
function getActiveCardIndex(track, cardSelector) {
    const cards = Array.from(track.querySelectorAll(cardSelector));
    if (!cards.length) return 0;

    const maxScroll = track.scrollWidth - track.clientWidth;
    if (maxScroll <= 1 || track.scrollLeft <= 2) return 0;
    if (track.scrollLeft >= maxScroll - 2) return cards.length - 1;

    const trackStart = track.scrollLeft + 20;
    let closestIdx = 0;
    let minDistance = Infinity;

    cards.forEach((card, idx) => {
        const cardOffset = card.offsetLeft - track.offsetLeft;
        const distance = Math.abs(cardOffset - trackStart);
        if (distance < minDistance) {
            minDistance = distance;
            closestIdx = idx;
        }
    });

    return closestIdx;
}

function setActiveDot(dotsContainerId, activeIndex) {
    const dotsContainer = document.getElementById(dotsContainerId);
    if (!dotsContainer) return;
    const dots = dotsContainer.querySelectorAll('.carousel-dot');
    dots.forEach((dot, idx) => {
        dot.classList.toggle('active', idx === activeIndex);
    });
}

/* --- TIMELINE SCROLL CONTROL & DOTS --- */
function scrollTimeline(direction) {
    const track = document.getElementById('timelineTrack');
    if (track) {
        const card = track.querySelector('.timeline-card');
        const gap = parseFloat(getComputedStyle(track).gap) || 24;
        const step = card ? (card.offsetWidth + gap) : 444;
        track.scrollBy({ left: direction * step, behavior: 'smooth' });
    }
}

function scrollToTimeline(index) {
    const track = document.getElementById('timelineTrack');
    if (track) {
        const cards = track.querySelectorAll('.timeline-card');
        if (cards[index]) {
            track.scrollTo({
                left: cards[index].offsetLeft - track.offsetLeft,
                behavior: 'smooth'
            });
            setActiveDot('timelineDots', index);
        }
    }
}

function updateTimelineDots() {
    const track = document.getElementById('timelineTrack');
    if (track) {
        const activeIdx = getActiveCardIndex(track, '.timeline-card');
        setActiveDot('timelineDots', activeIdx);
    }
}

/* --- STORIES SCROLL CONTROL & DOTS --- */
function scrollStories(direction) {
    const track = document.getElementById('storiesTrack');
    if (track) {
        const card = track.querySelector('.story-card');
        const gap = parseFloat(getComputedStyle(track).gap) || 24;
        const step = card ? (card.offsetWidth + gap) : 444;
        track.scrollBy({ left: direction * step, behavior: 'smooth' });
    }
}

function scrollToStory(index) {
    const track = document.getElementById('storiesTrack');
    if (track) {
        const cards = track.querySelectorAll('.story-card');
        if (cards[index]) {
            track.scrollTo({
                left: cards[index].offsetLeft - track.offsetLeft,
                behavior: 'smooth'
            });
            setActiveDot('storiesDots', index);
        }
    }
}

function updateStoriesDots() {
    const track = document.getElementById('storiesTrack');
    if (track) {
        const activeIdx = getActiveCardIndex(track, '.story-card');
        setActiveDot('storiesDots', activeIdx);
    }
}

/* --- 1. FEATURE BREAKDOWN HOTSPOT & RESPONSIVE LOGIC --- */
let currentIdx = 0;

function prevHotspot() {
    currentIdx = (currentIdx - 1 + 4) % 4;
    renderHotspot();
}

function nextHotspot() {
    currentIdx = (currentIdx + 1) % 4;
    renderHotspot();
}

function selectHotspot(id) {
    currentIdx = id - 1;
    renderHotspot();
}

function renderHotspot(shouldScroll = true) {
    // 1. Update active pin indicator on canvas/mini-map
    [1, 2, 3, 4].forEach(i => {
        const pin = document.getElementById(`hotspot-pin-${i}`);
        if (pin && pin.parentElement) {
            pin.parentElement.classList.toggle('active', i === (currentIdx + 1));
        }
    });

    // 2. Update active feature card state
    [1, 2, 3, 4].forEach(i => {
        const card = document.getElementById(`feature-card-${i}`);
        if (card) {
            card.classList.toggle('active', i === (currentIdx + 1));
        }
    });

    // 3. Update active dot
    setActiveDot('featuresDots', currentIdx);

    // 4. Scroll ONLY the horizontal track (never the whole window)
    if (shouldScroll && window.innerWidth < 1024) {
        const track = document.getElementById('featuresTrack');
        const activeCard = document.getElementById(`feature-card-${currentIdx + 1}`);
        if (track && activeCard) {
            track.scrollTo({
                left: activeCard.offsetLeft - track.offsetLeft,
                behavior: 'smooth'
            });
        }
    }
}

function updateFeaturesDots() {
    const track = document.getElementById('featuresTrack');

    if (track && window.innerWidth < 1024) {
        const cards = track.querySelectorAll('.feature-card');
        const trackCenter = track.scrollLeft + track.clientWidth / 2;
        cards.forEach((card, idx) => {
            const cardLeft = card.offsetLeft - track.offsetLeft;
            const cardRight = cardLeft + card.offsetWidth;
            if (trackCenter >= cardLeft && trackCenter <= cardRight) {
                currentIdx = idx;
                setActiveDot('featuresDots', idx);
                [1, 2, 3, 4].forEach(i => {
                    const pin = document.getElementById(`hotspot-pin-${i}`);
                    if (pin && pin.parentElement) {
                        pin.parentElement.classList.toggle('active', i === (idx + 1));
                    }
                });
            }
        });
    }
}

/* --- 2. FAQ ACCORDION LOGIC --- */
function toggleFaq(btn) {
    const body = btn.nextElementSibling;
    if (body) body.classList.toggle('hidden');
}

/* --- 3. MODALS & NAV LOGIC --- */
function toggleMobileNav() {
    const mobileNav = document.getElementById('mobile-nav');
    if (mobileNav) mobileNav.classList.toggle('active');
}

function openBuildModal() {
    const modal = document.getElementById('buildModal');
    if (modal) modal.classList.remove('hidden');
}

function closeBuildModal() {
    const modal = document.getElementById('buildModal');
    if (modal) modal.classList.add('hidden');
}

function openContactModal() {
    const modal = document.getElementById('contactModal');
    if (modal) modal.classList.remove('hidden');
}

function closeContactModal() {
    const modal = document.getElementById('contactModal');
    if (modal) modal.classList.add('hidden');
}

// Global Event Listeners
window.addEventListener('resize', () => {
    renderHotspot(false);
    updateTimelineDots();
    updateStoriesDots();
});

window.addEventListener('DOMContentLoaded', () => {
    if (typeof lucide !== 'undefined' && lucide.createIcons) {
        try { lucide.createIcons(); } catch (err) { console.warn(err); }
    }

    const timelineTrack = document.getElementById('timelineTrack');
    if (timelineTrack) {
        timelineTrack.addEventListener('scroll', updateTimelineDots, { passive: true });
        updateTimelineDots();
    }

    const storiesTrack = document.getElementById('storiesTrack');
    if (storiesTrack) {
        storiesTrack.addEventListener('scroll', updateStoriesDots, { passive: true });
        updateStoriesDots();
    }

    const featuresTrack = document.getElementById('featuresTrack');
    if (featuresTrack) {
        featuresTrack.addEventListener('scroll', updateFeaturesDots, { passive: true });
        updateFeaturesDots();
    }

    renderHotspot(false);
});