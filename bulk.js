
const disciplines = [
    "Cybersecurity & Software Engineering",
    "Data Science",
    "Human-Centred Computing",
    "Imaging, Sensing & Biomedical Engineering",
    "Power, Energy & Control Engineering"
];

function emptyRow() {
    return {
        name: "",
        designation: "",
        discipline: "",
        roomNumber: "",
        deskNumber: "",
        email: ""
    };
}


// Save and restore bulk editor data

const BULK_STORAGE_KEY = "eecs-bulk-signs";

function saveRows() {
    sessionStorage.setItem(
        BULK_STORAGE_KEY,
        JSON.stringify(rows)
    );
}

function loadRows() {
    try {
        const saved = sessionStorage.getItem(BULK_STORAGE_KEY);

        if (saved) {
            const parsed = JSON.parse(saved);

            if (Array.isArray(parsed)) {
                return parsed;
            }
        }
    } catch (error) {
        console.warn("Could not restore bulk signs:", error);
    }

    return [emptyRow()];
}

let rows = loadRows();


// Generate editable table rows

function renderRows() {
    const container = document.getElementById("sign-rows");

    container.innerHTML = "";

    rows.forEach((row, index) => {
        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td class="row-number">${index + 1}</td>

            <td>
                <input data-field="name"
                    placeholder="Staff name"
                    maxlength="50">
            </td>

            <td>
                <input data-field="designation"
                    placeholder="Designation"
                    maxlength="50">
            </td>

            <td>
                <input data-field="discipline"
                    list="discipline-options"
                    placeholder="Select or enter">
            </td>

            <td>
                <input data-field="roomNumber"
                    placeholder="Room">
            </td>

            <td>
                <input data-field="deskNumber"
                    placeholder="Desk">
            </td>

            <td>
                <input data-field="email"
                    placeholder="Email"
                    maxlength="40">
            </td>

            <td class="row-actions">
                <button class="duplicate-row"
                    title="Duplicate this row">
                    Duplicate
                </button>

                <button class="delete-row"
                    title="Delete this row">
                    Delete
                </button>
            </td>
        `;

        tr.querySelectorAll("input[data-field]").forEach(input => {
            const field = input.dataset.field;

            input.value = row[field];

            input.addEventListener("input", () => {
                row[field] = input.value;
                saveRows();
            });
        });

        tr.querySelector(".duplicate-row").addEventListener("click", () => {
            rows.splice(index + 1, 0, { ...row });
            renderRows();
        });

        tr.querySelector(".delete-row").addEventListener("click", () => {
            rows.splice(index, 1);
            renderRows();
        });

        container.appendChild(tr);
    });

        updateSignCount();
        saveRows();
}


// Discipline suggestions and custom entries

const disciplineList = document.createElement("datalist");

disciplineList.id = "discipline-options";

disciplines.forEach(discipline => {
    const option = document.createElement("option");
    option.value = discipline;
    disciplineList.appendChild(option);
});

document.body.appendChild(disciplineList);

// Update sign and page counts

function updateSignCount() {
    const count = rows.length;
    const pages = Math.ceil(count / 2);

    document.getElementById("sign-count").textContent =
        `${count} ${count === 1 ? "sign" : "signs"} · ${pages} A4 ${pages === 1 ? "page" : "pages"}`;
}

// Add a blank row

document.getElementById("add-row").addEventListener("click", () => {
    rows.push(emptyRow());
    renderRows();
});

document.getElementById("add-row-bottom").addEventListener("click", () => {
    rows.push(emptyRow());
    renderRows();
});


// Generate signs from bulk editor

document.getElementById("preview-signs").addEventListener("click", () => {

    const validRows = rows.filter(row => row.name.trim() !== "");

    if (validRows.length === 0) {
        alert("Please enter at least one staff name.");
        return;
    }

    const signs = validRows.map(row => ({
        layout: "single",

        discipline: row.discipline.trim(),

        showRoomNumber: row.roomNumber.trim() !== "",
        roomNumber: row.roomNumber.trim(),

        showDeskNumber: row.deskNumber.trim() !== "",
        deskNumber: row.deskNumber.trim(),

        people: [
            {
                name: row.name.trim(),
                designation: row.designation.trim(),
                email: row.email.trim()
            }
        ]
    }));

    const confirmed = confirm(
        `Generate ${signs.length} sign(s)? This will replace the current signs in the signage generator.`
    );

    if (!confirmed) {
        return;
    }

    saveRows();

    sessionStorage.setItem(
        "eecs-signs",
        JSON.stringify(signs)
    );

    window.location.href = "index.html";
});


// Initialise the table

renderRows();
