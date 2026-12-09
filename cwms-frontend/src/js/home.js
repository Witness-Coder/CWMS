
import { useEffect } from 'react';

// Scroll reveal animation
export const useScrollReveal = () => {
    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('show');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.15 }
        );

        const elements = document.querySelectorAll('.reveal-card');

        elements.forEach((element) => observer.observe(element));

        return () => observer.disconnect();
    }, []);
};

// Current year
export const getCurrentYear = () => {
    return new Date().getFullYear();
};
