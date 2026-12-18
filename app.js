// My Job Application Tracker
// I made this project to practise JavaScript and organize my job applications.

const form = document.getElementById("applicationForm");
const list = document.getElementById("applicationList");
const emptyMessage = document.getElementById("emptyMessage");
const searchInput = document.getElementById("search");
const statusFilter = document.getElementById("statusFilter");

// Get my saved applications from the browser.
// If this is the first time, start with an empty list.
let applications = JSON.parse(localStorage.getItem("myApplications")) || [];

function saveApplications() {
  localStorage.setItem("myApplications", JSON.stringify(applications));
}

function showStatistics() {
  document.getElementById("totalCount").textContent = applications.length;

  document.getElementById("appliedCount").textContent =
    applications.filter(function (item) {
      return item.status === "Applied";
    }).length;

  document.getElementById("interviewCount").textContent =
    applications.filter(function (item) {
      return item.status === "Interview";
    }).length;

  document.getElementById("offerCount").textContent =
    applications.filter(function (item) {
      return item.status === "Offer";
    }).length;
}

function showApplications() {
  const searchText = searchInput.value.toLowerCase();
  const selectedStatus = statusFilter.value;

  const filteredApplications = applications.filter(function (item) {
    const companyAndTitle = (item.company + " " + item.title).toLowerCase();
    const matchesSearch = companyAndTitle.includes(searchText);
    const matchesStatus =
      selectedStatus === "All" || item.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  list.innerHTML = "";

  filteredApplications.forEach(function (item) {
    const card = document.createElement("article");
    card.className = "application";

    card.innerHTML = `
      <span class="badge">${item.status}</span>
      <h3>${item.title}</h3>
      <div class="meta">${item.company} ${item.location ? "- " + item.location : ""}</div>
      <div class="meta">Applied: ${item.date}</div>
      <p class="notes">${item.notes}</p>
    `;

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const editButton = document.createElement("button");
    editButton.textContent = "Edit";
    editButton.onclick = function () {
      editApplication(item.id);
    };

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.className = "delete";
    deleteButton.onclick = function () {
      deleteApplication(item.id);
    };

    actions.appendChild(editButton);
    actions.appendChild(deleteButton);
    card.appendChild(actions);
    list.appendChild(card);
  });

  emptyMessage.hidden = filteredApplications.length > 0;
  showStatistics();
}

function clearForm() {
  form.reset();
  document.getElementById("applicationId").value = "";
  document.getElementById("date").value =
    new Date().toISOString().slice(0, 10);
  document.getElementById("formTitle").textContent = "Add application";
  document.getElementById("cancelEdit").hidden = true;
}

form.addEventListener("submit", function (event) {
  event.preventDefault();

  const application = {
    id: document.getElementById("applicationId").value || Date.now().toString(),
    company: document.getElementById("company").value,
    title: document.getElementById("title").value,
    location: document.getElementById("location").value,
    date: document.getElementById("date").value,
    status: document.getElementById("status").value,
    notes: document.getElementById("notes").value
  };

  const oldApplicationIndex = applications.findIndex(function (item) {
    return item.id === application.id;
  });

  if (oldApplicationIndex >= 0) {
    // I am editing an application that already exists.
    applications[oldApplicationIndex] = application;
  } else {
    // Add the new application to the beginning of the list.
    applications.unshift(application);
  }

  saveApplications();
  clearForm();
  showApplications();
});

function editApplication(id) {
  const application = applications.find(function (item) {
    return item.id === id;
  });

  if (!application) {
    return;
  }

  document.getElementById("applicationId").value = application.id;
  document.getElementById("company").value = application.company;
  document.getElementById("title").value = application.title;
  document.getElementById("location").value = application.location;
  document.getElementById("date").value = application.date;
  document.getElementById("status").value = application.status;
  document.getElementById("notes").value = application.notes;

  document.getElementById("formTitle").textContent = "Edit application";
  document.getElementById("cancelEdit").hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteApplication(id) {
  applications = applications.filter(function (item) {
    return item.id !== id;
  });

  saveApplications();
  showApplications();
}

document.getElementById("cancelEdit").addEventListener("click", clearForm);
searchInput.addEventListener("input", showApplications);
statusFilter.addEventListener("change", showApplications);

clearForm();
showApplications();
