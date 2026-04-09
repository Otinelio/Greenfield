/* CARTE PAGE — CATEGORY NAV */
document.addEventListener('DOMContentLoaded', () => {
  const catLinks = document.querySelectorAll('.cat-link');

  // Smooth scroll + active state
  catLinks.forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const target = document.getElementById(link.dataset.target);
      if (!target) return;

      catLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');

      const navH = document.querySelector('.nav')?.offsetHeight || 80;
      const top = target.getBoundingClientRect().top + window.scrollY - navH - 20;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  // Update active on scroll
  const sections = document.querySelectorAll('.menu-section[id]');
  const navH = document.querySelector('.nav')?.offsetHeight || 80;

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
      const sTop = section.offsetTop - navH - 40;
      if (window.scrollY >= sTop) current = section.id;
    });

    catLinks.forEach(link => {
      link.classList.toggle('active', link.dataset.target === current);
    });
  }, { passive: true });
});
