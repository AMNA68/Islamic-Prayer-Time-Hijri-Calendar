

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

async function loadAllCities() {
  document.getElementById("admin-loading").style.display = "block";
  document.getElementById("admin-error").style.display   = "none";

  try {
    var response = await fetch(API_URL + "/prayers");

    if (!response.ok) {
      throw new Error("Server error");
    }

    var data = await response.json();

    document.getElementById("admin-loading").style.display = "none";

    
    renderAdminTable(data);

    
    updateStats(data);

  } catch (error) {
    document.getElementById("admin-loading").style.display = "none";
    document.getElementById("admin-error").style.display   = "block";
  }
}


function renderAdminTable(data) {
  var tbody = document.getElementById("admin-table-body");
  tbody.innerHTML = "";

  if (data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="text-center text-muted">No cities found.</td></tr>';
    return;
  }

  for (var i = 0; i < data.length; i++) {
    var row = data[i];
    var tr = document.createElement("tr");

  
    tr.innerHTML =
      "<td>" + row.city    + "</td>" +
      "<td>" + row.fajr    + "</td>" +
      "<td>" + row.sunrise + "</td>" +
      "<td>" + row.dhuhr   + "</td>" +
      "<td>" + row.asr     + "</td>" +
      "<td>" + row.maghrib + "</td>" +
      "<td>" + row.isha    + "</td>" +
      "<td>" +
        "<button class='btn btn-warning btn-sm me-1' onclick='openEditForm(" + row.id + ")'>" +
          "<i class='bi bi-pencil'></i> Edit" +
        "</button>" +
        "<button class='btn btn-danger btn-sm' onclick='deleteCity(" + row.id + ")'>" +
          "<i class='bi bi-trash'></i> Delete" +
        "</button>" +
      "</td>";

    tbody.appendChild(tr);
  }
}


function updateStats(data) {
  document.getElementById("stat-cities").innerText = data.length;

  if (data.length > 0) {
    var earliest = data[0].fajr;
    for (var i = 1; i < data.length; i++) {
      if (data[i].fajr < earliest) {
        earliest = data[i].fajr;
      }
    }
    document.getElementById("stat-avg-fajr").innerText = earliest;
  }
}


async function loadFeedbacks() {
  try {
    var response = await fetch(API_URL + "/feedbacks");

    if (!response.ok) {
      throw new Error("Server error");
    }

    var data = await response.json();

    document.getElementById("stat-feedbacks").innerText = data.length;

    var tbody = document.getElementById("feedback-table-body");
    tbody.innerHTML = "";

    if (data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">No feedbacks yet.</td></tr>';
      return;
    }

    for (var i = 0; i < data.length; i++) {
      var fb = data[i];
      var tr = document.createElement("tr");
      tr.innerHTML =
        "<td>" + fb.name    + "</td>" +
        "<td>" + fb.email   + "</td>" +
        "<td>" + fb.city    + "</td>" +
        "<td>" + fb.subject + "</td>" +
        "<td>" + fb.message + "</td>" +
        "<td>" + fb.date    + "</td>";
      tbody.appendChild(tr);
    }

  } catch (error) {
    document.getElementById("stat-feedbacks").innerText = "!";
  }
}

async function addCity() {
  var city    = document.getElementById("add-city").value.trim();
  var date    = document.getElementById("add-date").value;
  var fajr    = document.getElementById("add-fajr").value;
  var sunrise = document.getElementById("add-sunrise").value;
  var dhuhr   = document.getElementById("add-dhuhr").value;
  var asr     = document.getElementById("add-asr").value;
  var maghrib = document.getElementById("add-maghrib").value;
  var isha    = document.getElementById("add-isha").value;


  if (city === "") {
    document.getElementById("add-err-city").innerText = "City name is required.";
    return;
  }
  document.getElementById("add-err-city").innerText = "";

  
  var newCity = {
    city:    city,
    date:    date || new Date().toISOString().split("T")[0],
    fajr:    fajr    || "00:00",
    sunrise: sunrise || "00:00",
    dhuhr:   dhuhr   || "00:00",
    asr:     asr     || "00:00",
    maghrib: maghrib || "00:00",
    isha:    isha    || "00:00"
  };

  try {
    
    var response = await fetch(API_URL + "/prayers", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(newCity)
    });

    if (!response.ok) {
      throw new Error("POST failed");
    }

    document.getElementById("add-city").value    = "";
    document.getElementById("add-date").value    = "";
    document.getElementById("add-fajr").value    = "";
    document.getElementById("add-sunrise").value = "";
    document.getElementById("add-dhuhr").value   = "";
    document.getElementById("add-asr").value     = "";
    document.getElementById("add-maghrib").value = "";
    document.getElementById("add-isha").value    = "";

   
    document.getElementById("add-success").style.display = "block";
    setTimeout(function () {
      document.getElementById("add-success").style.display = "none";
    }, 2000);

    loadAllCities();

  } catch (error) {
    alert("Could not add city. Is JSON Server running?");
  }
}


async function openEditForm(id) {
  try {
    var response = await fetch(API_URL + "/prayers/" + id);

    if (!response.ok) {
      throw new Error("Fetch failed");
    }

    var city = await response.json();

    document.getElementById("edit-id").value      = city.id;
    document.getElementById("edit-city").value    = city.city;
    document.getElementById("edit-date").value    = city.date;
    document.getElementById("edit-fajr").value    = city.fajr;
    document.getElementById("edit-sunrise").value = city.sunrise;
    document.getElementById("edit-dhuhr").value   = city.dhuhr;
    document.getElementById("edit-asr").value     = city.asr;
    document.getElementById("edit-maghrib").value = city.maghrib;
    document.getElementById("edit-isha").value    = city.isha;

    
    document.getElementById("edit-section").style.display = "block";

  
    document.getElementById("edit-section").scrollIntoView({ behavior: "smooth" });

  } catch (error) {
    alert("Could not load city data.");
  }
}


async function saveEdit() {
  var id = document.getElementById("edit-id").value;

  var updatedCity = {
    city:    document.getElementById("edit-city").value.trim(),
    date:    document.getElementById("edit-date").value,
    fajr:    document.getElementById("edit-fajr").value,
    sunrise: document.getElementById("edit-sunrise").value,
    dhuhr:   document.getElementById("edit-dhuhr").value,
    asr:     document.getElementById("edit-asr").value,
    maghrib: document.getElementById("edit-maghrib").value,
    isha:    document.getElementById("edit-isha").value
  };

  try {
    
    var response = await fetch(API_URL + "/prayers/" + id, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(updatedCity)
    });

    if (!response.ok) {
      throw new Error("PUT failed");
    }

   
    document.getElementById("edit-success").style.display = "block";
    setTimeout(function () {
      document.getElementById("edit-success").style.display = "none";
    }, 2000);

    
    loadAllCities();

  } catch (error) {
    alert("Could not save changes. Is JSON Server running?");
  }
}


function cancelEdit() {
  document.getElementById("edit-section").style.display = "none";
}


async function deleteCity(id) {
  var confirmed = confirm("Are you sure you want to delete this city?");
  if (!confirmed) return;

  try {
    var response = await fetch(API_URL + "/prayers/" + id, {
      method: "DELETE"
    });

    if (!response.ok) {
      throw new Error("DELETE failed");
    }

    loadAllCities();

  } catch (error) {
    alert("Could not delete city. Is JSON Server running?");
  }
}


loadAllCities();
loadFeedbacks();
