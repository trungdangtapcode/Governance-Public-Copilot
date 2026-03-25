const state = {
  currentCaseId: localStorage.getItem("citizenCaseId") || null,
  currentCase: null
};

const samples = {
  national_id: {
    kind: "national_id",
    name: "Owner National ID",
    extractedFields: {
      fullName: "Nguyen Van A",
      documentNumber: "ID-2026-001"
    }
  },
  business_form: {
    kind: "business_form",
    name: "Business Registration Form",
    extractedFields: {
      ownerName: "Nguyen Van A",
      businessName: "Saigon Bean Lab"
    }
  },
  utility_bill: {
    kind: "utility_bill",
    name: "Utility Bill",
    extractedFields: {
      addressLine: "12 Nguyen Hue, District 1"
    }
  },
  food_safety_form: {
    kind: "food_safety_form",
    name: "Food Safety Form",
    extractedFields: {
      businessName: "Saigon Bean Lab"
    }
  },
  tax_registration_form: {
    kind: "tax_registration_form",
    name: "Tax Registration Form",
    extractedFields: {
      taxContactName: "Nguyen Van A"
    }
  }
};

async function request(path, options = {}) {
  const response = await fetch(path, {
    headers: {
      "content-type": "application/json",
      ...(options.headers || {})
    },
    ...options
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.message || "Request failed");
  }

  return response.json();
}

async function loadCases() {
  const cases = await request("/cases");
  renderCaseList(cases);

  if (state.currentCaseId) {
    await loadCase(state.currentCaseId);
  }
}

async function loadCase(caseId) {
  state.currentCase = await request(`/cases/${caseId}`);
  state.currentCaseId = state.currentCase.id;
  localStorage.setItem("citizenCaseId", state.currentCaseId);
  renderCase(state.currentCase);
  const cases = await request("/cases");
  renderCaseList(cases);
}

function renderCaseList(cases) {
  const container = document.getElementById("case-list");

  if (!cases.length) {
    container.innerHTML = '<p class="empty">No cases yet.</p>';
    return;
  }

  container.innerHTML = cases
    .map(
      (citizenCase) => `
        <button class="card-list-item secondary" data-case-id="${citizenCase.id}">
          <h3>${citizenCase.goal}</h3>
          <p class="meta">${citizenCase.businessType || "unclassified"} · ${citizenCase.status.replaceAll("_", " ")}</p>
          <p class="meta">${citizenCase.progressPercent}% complete</p>
        </button>
      `
    )
    .join("");

  container.querySelectorAll("[data-case-id]").forEach((button) => {
    button.addEventListener("click", () => loadCase(button.dataset.caseId));
  });
}

function pill(status) {
  return `<span class="badge pill-${status}">${status.replaceAll("_", " ")}</span>`;
}

function renderCase(citizenCase) {
  document.getElementById("summary-card").innerHTML = `
    <div class="badge-row">
      <span class="badge">${citizenCase.profile.businessType || "unknown business"}</span>
      <span class="badge">${citizenCase.status.replaceAll("_", " ")}</span>
    </div>
    <div class="progress-meter"><span style="width:${citizenCase.summary.progressPercent}%"></span></div>
    <strong>${citizenCase.summary.progressPercent}% complete</strong>
    <p>${citizenCase.summary.nextBestAction}</p>
    <p class="meta">Current step: ${citizenCase.summary.currentStepTitle}</p>
    <p class="meta">Blockers: ${citizenCase.summary.blockers.length ? citizenCase.summary.blockers.join(", ") : "none"}</p>
  `;

  document.getElementById("workflow-steps").innerHTML = citizenCase.plan
    .map(
      (step) => `
        <div class="card-list-item step-item">
          <h3>${step.title}</h3>
          <p>${step.description}</p>
          <div class="badge-row">${pill(step.status)}</div>
        </div>
      `
    )
    .join("");

  document.getElementById("timeline").innerHTML = citizenCase.timeline
    .slice(-12)
    .reverse()
    .map(
      (event) => `
        <div class="card-list-item timeline-item">
          <h3>${event.type}</h3>
          <p>${event.summary}</p>
          <p class="meta">${event.actor} · ${new Date(event.createdAt).toLocaleString()}</p>
        </div>
      `
    )
    .join("");

  document.getElementById("requirements").innerHTML = citizenCase.requirements
    .map(
      (requirement) => `
        <div class="card-list-item">
          <h3>${requirement.title}</h3>
          <p>${requirement.description}</p>
          <p class="meta">${requirement.plainLanguageHint || ""}</p>
          <div class="badge-row">
            ${pill(requirement.status)}
            ${requirement.blocker ? '<span class="badge">blocker</span>' : ""}
          </div>
        </div>
      `
    )
    .join("");

  document.getElementById("documents").innerHTML = citizenCase.documents.length
    ? citizenCase.documents
        .map(
          (document) => `
            <div class="card-list-item">
              <h3>${document.name}</h3>
              <p class="meta">${document.kind}</p>
              <div class="badge-row">${pill(document.status)}</div>
              <p class="meta">${document.issues.length ? document.issues.join(" ") : "No issues detected."}</p>
            </div>
          `
        )
        .join("")
    : '<p class="empty">No uploaded documents yet.</p>';

  document.getElementById("recovery-options").innerHTML = citizenCase.recoveryOptions.length
    ? citizenCase.recoveryOptions
        .map(
          (option) => `
            <div class="card-list-item">
              <h3>${option.title}</h3>
              <p>${option.description}</p>
              <p class="meta">Trigger: ${option.trigger}</p>
            </div>
          `
        )
        .join("")
    : '<p class="empty">No recovery options yet.</p>';

  document.getElementById("approvals").innerHTML = citizenCase.approvals.length
    ? citizenCase.approvals
        .map(
          (approval) => `
            <div class="card-list-item approval-item">
              <h3>${approval.action}</h3>
              <div class="badge-row">${pill(approval.status)}</div>
              <p class="meta">${approval.reason || "Awaiting decision"}</p>
              ${
                approval.status === "pending"
                  ? `
                    <div class="approval-actions">
                      <button data-approve="${approval.id}" type="button">Approve</button>
                      <button class="secondary" data-reject="${approval.id}" type="button">Reject</button>
                    </div>
                  `
                  : ""
              }
            </div>
          `
        )
        .join("")
    : '<p class="empty">No approvals configured.</p>';

  document.querySelectorAll("[data-approve]").forEach((button) => {
    button.addEventListener("click", () => submitApproval(button.dataset.approve, "approved"));
  });

  document.querySelectorAll("[data-reject]").forEach((button) => {
    button.addEventListener("click", () => submitApproval(button.dataset.reject, "rejected"));
  });
}

async function createCase(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const citizenCase = await request("/cases", {
    method: "POST",
    body: JSON.stringify({
      goal: form.get("goal"),
      locale: form.get("locale"),
      location: form.get("location")
    })
  });

  await loadCase(citizenCase.id);
}

async function uploadDocument(payload) {
  if (!state.currentCaseId) {
    alert("Create a case first.");
    return;
  }

  const citizenCase = await request(`/cases/${state.currentCaseId}/documents`, {
    method: "POST",
    body: JSON.stringify(payload)
  });
  state.currentCase = citizenCase;
  renderCase(citizenCase);
  const cases = await request("/cases");
  renderCaseList(cases);
}

async function submitDocumentForm(event) {
  event.preventDefault();

  const form = new FormData(event.currentTarget);
  const extractedFields = {};
  for (const field of [
    "ownerName",
    "businessName",
    "addressLine",
    "fullName",
    "documentNumber",
    "taxContactName"
  ]) {
    const value = String(form.get(field) || "").trim();
    if (value) {
      extractedFields[field] = value;
    }
  }

  await uploadDocument({
    kind: form.get("kind"),
    name: form.get("name"),
    extractedFields
  });
}

async function submitFeedback(event) {
  event.preventDefault();

  if (!state.currentCaseId) {
    alert("Create a case first.");
    return;
  }

  const form = new FormData(event.currentTarget);
  const citizenCase = await request(`/cases/${state.currentCaseId}/feedback`, {
    method: "POST",
    body: JSON.stringify({
      message: form.get("message")
    })
  });
  state.currentCase = citizenCase;
  renderCase(citizenCase);
  const cases = await request("/cases");
  renderCaseList(cases);
}

async function submitApproval(approvalId, decision) {
  if (!state.currentCaseId) {
    return;
  }

  const citizenCase = await request(`/cases/${state.currentCaseId}/approvals/${approvalId}`, {
    method: "POST",
    body: JSON.stringify({
      decision
    })
  });

  state.currentCase = citizenCase;
  renderCase(citizenCase);
  const cases = await request("/cases");
  renderCaseList(cases);
}

document.getElementById("create-case-form").addEventListener("submit", createCase);
document.getElementById("document-form").addEventListener("submit", submitDocumentForm);
document.getElementById("feedback-form").addEventListener("submit", submitFeedback);

document.querySelectorAll("[data-sample]").forEach((button) => {
  button.addEventListener("click", () => uploadDocument(samples[button.dataset.sample]));
});

loadCases().catch((error) => {
  document.getElementById("summary-card").innerHTML = `<p>${error.message}</p>`;
});
