var API_URL = "http://localhost:3000";

var darkToggle = document.getElementById("darkToggle");

if (localStorage.getItem("darkMode") === "on") {
  document.body.classList.add("dark-mode");
  darkToggle.checked = true;
}

darkToggle.addEventListener("change", function () {
  if (darkToggle.checked) {
    document.body.classList.add("dark-mode");
    localStorage.setItem("darkMode", "on");
  } else {
    document.body.classList.remove("dark-mode");
    localStorage.setItem("darkMode", "off");
  }
});

function showDates() {
  var today = new Date();

  document.getElementById("today-date").innerText = "Today: " + today.toDateString();

  var hijriFull = new Intl.DateTimeFormat("en-u-ca-islamic", {
    day: "numeric",
    month: "long",
    year: "numeric",
    weekday: "long"
  }).format(today);

  document.getElementById("hijri-date").innerText = "Hijri: " + hijriFull;

  var hijriMonth = new Intl.DateTimeFormat("en-u-ca-islamic", { month: "long" }).format(today);
  var hijriYear  = new Intl.DateTimeFormat("en-u-ca-islamic", { year: "numeric" }).format(today);

  document.getElementById("hijri-info").innerHTML =
    '<div class="col-md-4"><div class="hijri-box"><strong>Full Hijri Date:</strong><br>' + hijriFull + '</div></div>' +
    '<div class="col-md-4"><div class="hijri-box"><strong>Hijri Month:</strong><br>' + hijriMonth + '</div></div>' +
    '<div class="col-md-4"><div class="hijri-box"><strong>Hijri Year:</strong><br>' + hijriYear + '</div></div>';
}

async function loadPrayerTimes() {
  document.getElementById("loading-msg").style.display = "block";
  document.getElementById("error-msg").style.display   = "none";
  document.getElementById("empty-state").style.display = "none";

  try {
    var response = await fetch(API_URL + "/prayers");

    if (!response.ok) {
      throw new Error("Server error");
    }

    var data = await response.json();

    document.getElementById("loading-msg").style.display = "none";

    renderPrayerTable(data);
    fillCityDropdown(data);

  } catch (error) {
    document.getElementById("loading-msg").style.display = "none";
    document.getElementById("error-msg").style.display   = "block";
  }
}

function renderPrayerTable(data) {
  var tbody = document.getElementById("prayer-table-body");
  tbody.innerHTML = "";

  if (data.length === 0) {
    document.getElementById("empty-state").style.display = "block";
    return;
  }

  for (var i = 0; i < data.length; i++) {
    var row = data[i];
    var tr = document.createElement("tr");
    tr.innerHTML =
      "<td><strong>" + row.city + "</strong></td>" +
      "<td>" + row.fajr    + "</td>" +
      "<td>" + row.sunrise + "</td>" +
      "<td>" + row.dhuhr   + "</td>" +
      "<td>" + row.asr     + "</td>" +
      "<td>" + row.maghrib + "</td>" +
      "<td>" + row.isha    + "</td>";
    tbody.appendChild(tr);
  }
}

function fillCityDropdown(data) {
  var select = document.getElementById("cityFilter");
  select.innerHTML = '<option value="">-- All Cities --</option>';

  for (var i = 0; i < data.length; i++) {
    var option = document.createElement("option");
    option.value = data[i].city;
    option.innerText = data[i].city;
    select.appendChild(option);
  }
}

async function filterByCity() {
  var selectedCity = document.getElementById("cityFilter").value;

  if (selectedCity === "") {
    loadPrayerTimes();
    return;
  }

  document.getElementById("loading-msg").style.display = "block";
  document.getElementById("error-msg").style.display   = "none";
  document.getElementById("empty-state").style.display = "none";

  try {
    var response = await fetch(API_URL + "/prayers?city=" + selectedCity);

    if (!response.ok) {
      throw new Error("Server error");
    }

    var data = await response.json();

    document.getElementById("loading-msg").style.display = "none";
    renderPrayerTable(data);

  } catch (error) {
    document.getElementById("loading-msg").style.display = "none";
    document.getElementById("error-msg").style.display   = "block";
  }
}

function validateFeedback() {
  var isValid = true;

  var name    = document.getElementById("fb-name").value.trim();
  var email   = document.getElementById("fb-email").value.trim();
  var city    = document.getElementById("fb-city").value.trim();
  var subject = document.getElementById("fb-subject").value.trim();
  var message = document.getElementById("fb-message").value.trim();

  document.getElementById("err-name").innerText    = "";
  document.getElementById("err-email").innerText   = "";
  document.getElementById("err-city").innerText    = "";
  document.getElementById("err-subject").innerText = "";
  document.getElementById("err-message").innerText = "";

  if (name === "") {
    document.getElementById("err-name").innerText = "Name is required.";
    isValid = false;
  }

  if (email === "") {
    document.getElementById("err-email").innerText = "Email is required.";
    isValid = false;
  } else if (!email.includes("@") || !email.includes(".")) {
    document.getElementById("err-email").innerText = "Please enter a valid email.";
    isValid = false;
  }

  if (city === "") {
    document.getElementById("err-city").innerText = "City is required.";
    isValid = false;
  }

  if (subject === "") {
    document.getElementById("err-subject").innerText = "Subject is required.";
    isValid = false;
  }

  if (message === "") {
    document.getElementById("err-message").innerText = "Message is required.";
    isValid = false;
  } else if (message.length < 10) {
    document.getElementById("err-message").innerText = "Message must be at least 10 characters.";
    isValid = false;
  }

  return isValid;
}

async function submitFeedback() {
  var valid = validateFeedback();
  if (!valid) return;

  var feedbackData = {
    name:    document.getElementById("fb-name").value.trim(),
    email:   document.getElementById("fb-email").value.trim(),
    city:    document.getElementById("fb-city").value.trim(),
    subject: document.getElementById("fb-subject").value.trim(),
    message: document.getElementById("fb-message").value.trim(),
    date:    new Date().toISOString().split("T")[0]
  };

  try {
    var response = await fetch(API_URL + "/feedbacks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(feedbackData)
    });

    if (!response.ok) {
      throw new Error("POST failed");
    }

    document.getElementById("fb-name").value    = "";
    document.getElementById("fb-email").value   = "";
    document.getElementById("fb-city").value    = "";
    document.getElementById("fb-subject").value = "";
    document.getElementById("fb-message").value = "";

    document.getElementById("form-success").style.display = "block";

    setTimeout(function () {
      document.getElementById("form-success").style.display = "none";
    }, 3000);

  } catch (error) {
    alert("Could not submit feedback. Is JSON Server running?");
  }
}

showDates();
loadPrayerTimes();