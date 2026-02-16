/* ============================================================================
   PAISLEY IN YOUR POCKET (PiP) - MAIN JAVASCRIPT
   Modern, accessible interactions with Firebase integration ready
   
   Features:
   - Modal management with focus trapping (accessibility)
   - Form validation with email and password matching
   - Smooth scroll animations with Intersection Observer
   - Notification system (success, error, info)
   - Firebase integration placeholder
   
   Browser Support: All modern browsers (ES6+)
   Dependencies: None - vanilla JavaScript only
   ============================================================================ */

/* === INITIALIZATION ===
   Run when the DOM is fully loaded
   Initializes all interactive features in order
*/
document.addEventListener('DOMContentLoaded', () => {
    console.log('🎉 PiP App Initialized');
    
    // Initialize all interactive features sequentially
    initModal();                    // Setup signup modal
    initFormValidation();           // Setup form submission
    initSmoothScroll();             // Setup smooth scrolling for anchor links
    initAnimations();               // Setup scroll-triggered animations
    
    // Firebase configuration placeholder
    // Uncomment when Firebase is configured
    // initFirebase();
});


/* === MODAL MANAGEMENT ===
   Handles signup modal display, closing, and keyboard navigation
   Includes accessibility features like focus trapping and Escape key support
*/
function initModal() {
    const modal = document.getElementById('signupModal');
    const signupBtn = document.querySelector('button[onclick*="signupModal"]');
    const closeBtn = document.querySelector('.close');
    
    /* Close modal when clicking outside (on the dark overlay) */
    window.onclick = (event) => {
        if (event.target === modal) {
            closeModal();
        }
    };
    
    /* Close modal with Escape key for accessibility */
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.style.display === 'block') {
            closeModal();
        }
    });
    
    /* Helper function to close modal and restore scroll */
    function closeModal() {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';  // Re-enable page scrolling
    }
    
    /* Trap focus inside modal when open (keyboard navigation accessibility) */
    modal.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
            trapFocus(modal, e);
        }
    });
}

/**
 * Focus trap - keeps keyboard navigation within modal
 * When Tab is pressed on last element, focus returns to first
 * When Shift+Tab is pressed on first element, focus goes to last
 * 
 * @param {HTMLElement} element - The modal container element
 * @param {KeyboardEvent} event - The keyboard event object
 */
function trapFocus(element, event) {
    // Find all focusable elements within the modal
    const focusableElements = element.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    
    /* If Shift+Tab on first element, move to last */
    if (event.shiftKey && document.activeElement === firstElement) {
        lastElement.focus();
        event.preventDefault();
    } 
    /* If Tab on last element, move to first */
    else if (!event.shiftKey && document.activeElement === lastElement) {
        firstElement.focus();
        event.preventDefault();
    }
}


/* === FORM VALIDATION AND SUBMISSION ===
   Handles user signup form with email and password validation
   Includes loading states, error handling, and success notifications
*/
function initFormValidation() {
    const form = document.getElementById('signupForm');
    
    // Exit early if form doesn't exist
    if (!form) return;
    
    /* Intercept form submission - prevent default POST behavior */
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        /* Get form values */
        const email = form.querySelector('input[name="email"]').value;
        const password = form.querySelector('input[name="password"]').value;
        const passwordRepeat = form.querySelector('input[name="password-repeat"]').value;
        
        /* === VALIDATION CHECKS === */
        
        /* Check 1: Valid email format */
        if (!validateEmail(email)) {
            showError('Please enter a valid email address');
            return;
        }
        
        /* Check 2: Password minimum length */
        if (password.length < 8) {
            showError('Password must be at least 8 characters long');
            return;
        }
        
        /* Check 3: Password confirmation match */
        if (password !== passwordRepeat) {
            showError('Passwords do not match');
            return;
        }
        
        /* All validations passed - show loading state */
        const submitBtn = form.querySelector('.signup');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Creating Account...';
        submitBtn.disabled = true;
        
        try {
            /* Firebase authentication would go here */
            // const user = await firebase.auth().createUserWithEmailAndPassword(email, password);
            
            /* Simulate API call for demo (1.5 second delay) */
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            /* Success! Show notification and close modal */
            showSuccess('Account created successfully!');
            form.reset();
            
            /* Close modal after brief delay so user sees success message */
            setTimeout(() => {
                document.getElementById('signupModal').style.display = 'none';
                document.body.style.overflow = 'auto';
            }, 2000);
            
        } catch (error) {
            /* Handle any errors during account creation */
            showError('An error occurred. Please try again.');
            console.error('Signup error:', error);
        } finally {
            /* Restore button to original state */
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });
}

/**
 * Validate email format using regex
 * Checks for: non-whitespace @ non-whitespace . non-whitespace
 * 
 * @param {string} email - Email address to validate
 * @returns {boolean} True if valid email format
 */
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

/**
 * Show error notification (red gradient)
 * 
 * @param {string} message - Error message to display
 */
function showError(message) {
    showNotification(message, 'error');
}

/**
 * Show success notification (green gradient)
 * 
 * @param {string} message - Success message to display
 */
function showSuccess(message) {
    showNotification(message, 'success');
}

/**
 * Display toast notification with animation
 * Auto-hides after 4 seconds with slide-out animation
 * Only one notification displayed at a time
 * 
 * @param {string} message - Notification message text
 * @param {string} type - Notification type: 'error' (red), 'success' (green), or 'info' (default purple)
 */
function showNotification(message, type = 'info') {
    /* Remove any existing notification to show only one at a time */
    const existingNotif = document.querySelector('.notification');
    if (existingNotif) existingNotif.remove();
    
    /* Create notification element */
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    /* Inline styles for positioning and animation */
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 12px;
        color: white;
        font-weight: 600;
        z-index: 10000;
        animation: slideInRight 0.3s ease-out;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
        max-width: 400px;
    `;
    
    /* Apply type-specific background gradient */
    if (type === 'error') {
        /* Red/pink gradient for errors */
        notification.style.background = 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)';
    } else if (type === 'success') {
        /* Green gradient for success */
        notification.style.background = 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)';
    } else {
        /* Purple gradient for info (default) */
        notification.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
    }
    
    /* Add to page */
    document.body.appendChild(notification);
    
    /* Auto-remove after 4 seconds with slide-out animation */
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

/* Inject notification animations into page head */
const style = document.createElement('style');
style.textContent = `
    /* Slide in from right on entry */
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    /* Slide out to right on exit */
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100px);
        }
    }
`;
document.head.appendChild(style);

/* === SMOOTH SCROLL FOR ANCHOR LINKS ===
   Enables smooth scrolling when clicking internal links with # anchors
   Better UX than instant jumps to target elements
*/
function initSmoothScroll() {
    /* Find all anchor links pointing to page sections */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();  /* Prevent default jump behavior */
            
            /* Find target element by ID */
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                /* Smooth scroll to target with animation */
                target.scrollIntoView({
                    behavior: 'smooth',     /* Enables smooth animation */
                    block: 'start'          /* Align target to top of viewport */
                });
            }
        });
    });
}

/* === SCROLL ANIMATIONS ===
   Uses Intersection Observer API to trigger animations when elements enter viewport
   Elements fade in from below as user scrolls - creates engaging effect
   Performance optimized - no scroll event listeners, native browser API
*/
function initAnimations() {
    /* Configuration for Intersection Observer */
    const observerOptions = {
        threshold: 0.1,                 /* Trigger when 10% of element is visible */
        rootMargin: '0px 0px -50px 0px' /* Start animation 50px before element fully enters */
    };
    
    /* Create observer instance - callback fires when elements intersect */
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            /* If element is now visible on screen */
            if (entry.isIntersecting) {
                /* Animate to final state - remove fade and translate */
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    /* Observe all paragraph and image elements for animation */
    document.querySelectorAll('p, .hero-image').forEach(el => {
        /* Set initial state (hidden and below) */
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        
        /* Start observing this element */
        observer.observe(el);
    });
}

/* === FIREBASE INTEGRATION (PLACEHOLDER) ===
   Placeholder function for Firebase authentication setup
   Uncomment and add credentials when Firebase is configured
   
   Firebase provides:
   - User authentication (email/password, OAuth, etc.)
   - Realtime database for user data
   - Cloud functions for backend logic
   - Hosting for deployed app
*/
function initFirebase() {
    /* Firebase configuration object - replace with your actual project config */
    const firebaseConfig = {
        apiKey: "YOUR_API_KEY",
        authDomain: "YOUR_AUTH_DOMAIN",
        databaseURL: "YOUR_DATABASE_URL",
        projectId: "YOUR_PROJECT_ID",
        storageBucket: "YOUR_STORAGE_BUCKET",
        messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
        appId: "YOUR_APP_ID"
    };
    
    /* Initialize Firebase with config
    // firebase.initializeApp(firebaseConfig); */
    
    console.log('Firebase integration ready');
}

/* === UTILITY FUNCTIONS ===
   Helper functions for common operations
*/

/**
 * Debounce function - delays execution of a function until specified time passes without calls
 * Useful for performance optimization on frequently fired events (scroll, resize, search input)
 * 
 * @param {Function} func - Function to debounce
 * @param {number} wait - Milliseconds to wait before executing
 * @returns {Function} Debounced function
 * 
 * Example: window.addEventListener('resize', debounce(handleResize, 250));
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        /* Clear existing timeout */
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        /* Set new timeout - resets on each call */
        timeout = setTimeout(later, wait);
    };
}

/* === PERFORMANCE MONITORING ===
   Logs page load performance metrics to console
   Helps identify bottlenecks and optimization opportunities
*/
window.addEventListener('load', () => {
    if ('performance' in window) {
        /* Get timing data from Performance API */
        const perfData = window.performance.timing;
        const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
        console.log(`⚡ Page loaded in ${pageLoadTime}ms`);
    }
});

/* === MODULE EXPORTS ===
   Export utility functions for use in other modules or testing
*/
export { showNotification, validateEmail, debounce };
