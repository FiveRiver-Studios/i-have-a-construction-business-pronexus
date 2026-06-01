async function submitLeadForm(form) {
  const status = form.querySelector("[data-form-status]");
  const submitButton = form.querySelector('button[type="submit"]');
  const get = (name, fallback = "") => {
    const field = form.elements.namedItem(name);
    if (!field) return fallback;
    if ("value" in field) return String(field.value || fallback);
    return fallback;
  };

  const payload = {
    name: get("name"),
    email: get("email"),
    phone: get("phone"),
    city: get("city"),
    postalCode: get("postalCode"),
    serviceInterest: get("serviceInterest"),
    propertyType: get("propertyType"),
    heatingSystem: get("heatingSystem"),
    projectTimeline: get("projectTimeline"),
    notes: get("notes"),
    consent: Boolean(form.elements.consent && form.elements.consent.checked),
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
