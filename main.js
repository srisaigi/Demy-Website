document.addEventListener('DOMContentLoaded', () => {
  const navLinks = document.querySelectorAll('.main-nav a');

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.forEach((item) => item.classList.remove('active'));
      link.classList.add('active');
    });
  });

  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');

  const parseJsonSafely = async (response) => {
    const text = await response.text();

    if (!text) {
      return { message: 'Your enquiry has been sent successfully.' };
    }

    const trimmed = text.trim();
    if (!trimmed) {
      return { message: 'Your enquiry has been sent successfully.' };
    }

    try {
      return JSON.parse(trimmed);
    } catch (error) {
      return {
        message: trimmed.slice(0, 200) || 'Request failed. Please try again later.',
      };
    }
  };

  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      const formData = new FormData(contactForm);
      const payload = Object.fromEntries(formData.entries());
      const formBody = new URLSearchParams(formData).toString();

      formStatus.textContent = 'Sending your enquiry...';
      formStatus.style.color = '#0f5fb3';

      try {
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
          },
          body: formBody,
        });

        const result = await parseJsonSafely(response);

        if (!response.ok) {
          throw new Error(result.message || 'Unable to send message.');
        }

        formStatus.textContent = result.message || 'Your enquiry has been sent successfully.';
        formStatus.style.color = '#0e7a3d';
        contactForm.reset();
      } catch (error) {
        formStatus.textContent = error.message || 'Something went wrong. Please try again later.';
        formStatus.style.color = '#b42318';
      }
    });
  }
});
