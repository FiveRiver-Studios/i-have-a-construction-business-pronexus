async function submitLeadForm(form) {
  const status = form.querySelector("[data-form-status]");
  const submitButton = form.querySelector('button[type="submit"]');

  const payload = {
    name: form.elements.name.value,
    email: form.elements.email.value,
    phone: form.elements.phone.value,
    city: form.elements.city.value,
    postalCode: form.elements.postalCode.value,
    serviceInterest: form.elements.serviceInterest.value,
    propertyType: form.elements.propertyType.value,
    heatingSystem: form.elements.heatingSystem.value,
    projectTimeline: form.elements.projectTimeline.value,
    notes: form.elements.notes.value,
    consent: form.elements.consent.checked,
    page: window.location.pathname,
  };

  status.textContent = "Submitting your details...";
  status.dataset.state = "pending";
  submitButton.disabled = true;

  try {
    const response = await fetch("/api/leads", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    if (!response.ok || !result.ok) {
      throw new Error(result.message || "Submission failed");
    }

    window.location.href = "/thank-you";
  } catch (error) {
    status.textContent = error.message || "Something went wrong. Please try again.";
    status.dataset.state = "error";
    submitButton.disabled = false;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("form[data-lead-form]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      submitLeadForm(form);
    });
  });
});
