
const emptyPerson = () => ({
    name: "",
    designation: "",
    email: ""
});

const emptySign = () => ({
    layout: "single",
    discipline: "",
    showRoomNumber: false,
    roomNumber: "",
    showDeskNumber: false,
    deskNumber: "",
    people: [emptyPerson()]
});

let signs = JSON.parse(
    sessionStorage.getItem("eecs-signs")
) || [emptySign()];

// Generate input fields
const disciplines = [
    "Cybersecurity & Software Engineering",
    "Data Science",
    "Human-Centred Computing",
    "Imaging, Sensing & Biomedical Engineering",
    "Power, Energy & Control Engineering"
];

function renderInputs() {
    const container = document.getElementById("sign-inputs");
    container.innerHTML = "";

    signs.forEach((sign, index) => {
        const section = document.createElement("section");

        section.innerHTML = `
            <h3>Sign ${index + 1}</h3>

            <label>Discipline or Office</label>
            <select class="discipline-select">
                <option value="">Select a Discipline</option>
                ${disciplines.map(d =>
                    `<option value="${d}">${d}</option>`
                ).join("")}
                <option value="custom">Custom</option>
            </select>

            <input class="custom-discipline"
                placeholder="Organisation, department or office"
                hidden>

            <label>Staff name</label>
            <input data-field="name"
                placeholder="Staff member's name">
            
            <div class="designation"></div>
                
            <label>Designation</label>
            <input data-field="designation"
                placeholder="Position or job title">

            <label>Email</label>
            <input data-field="email"
                placeholder="Email address">
            <div class="number-row">
                <input class="room-number" placeholder="Room number">
                <label>
                    <input type="checkbox" class="room-toggle">
                    Show room number
                </label>
            </div>

            <div class="number-row">
                <input class="desk-number" placeholder="Desk number">
                <label>
                    <input type="checkbox" class="desk-toggle">
                    Show desk number
                </label>
            </div>

            <button class="duplicate">Duplicate</button>
            <button class="remove">Remove</button>
            <hr>
        `;

    const disciplineSelect = section.querySelector(".discipline-select");
    const customDiscipline = section.querySelector(".custom-discipline");

    const isCustom = sign.discipline &&
        !disciplines.includes(sign.discipline);

    disciplineSelect.value = isCustom
        ? "custom"
        : sign.discipline;

    customDiscipline.hidden = !isCustom;
    customDiscipline.value = isCustom ? sign.discipline : "";

    disciplineSelect.addEventListener("change", () => {
        const custom = disciplineSelect.value === "custom";

        customDiscipline.hidden = !custom;

        sign.discipline = custom
            ? customDiscipline.value
            : disciplineSelect.value;

        renderPreview();
    });

    customDiscipline.addEventListener("input", () => {
        sign.discipline = customDiscipline.value;
        renderPreview();
    });

        section.querySelectorAll("input[data-field]").forEach(input =>
            {
                const field = input.dataset.field;
            input.value = field === "discipline"
                ? sign[field]
                : sign.people[0][field];
            const limits = {
                name: 50,
                designation: 50,
                email: 40
            };

            if (limits[field]) {
                input.maxLength = limits[field];
            }    
            if (limits[field]) {
                const counter = document.createElement("div");
                counter.className = "character-counter";

                function updateCounter() {
                    counter.textContent =
                        `${input.value.length} / ${limits[field]}`;

                    counter.classList.toggle(
                        "limit-reached",
                        input.value.length >= limits[field]
                    );
                }

                input.after(counter);
                input.addEventListener("input", updateCounter);
                updateCounter();
            }

            input.addEventListener("input", () => {
                if (field === "discipline") {
                    sign[field] = input.value;
                } else {
                    sign.people[0][field] = input.value;
                }
                renderPreview();
            });
        });
        ["room", "desk"].forEach(type => {
            const toggle = section.querySelector(`.${type}-toggle`);
            const input = section.querySelector(`.${type}-number`);
            const numberField = `${type}Number`;
            const showField = type === "room"
                ? "showRoomNumber"
                : "showDeskNumber";

            toggle.checked = sign[showField] || false;
            input.value = sign[numberField] || "";

            toggle.onchange = () => {
                sign[showField] = toggle.checked;
                renderPreview();
            };

            input.oninput = () => {
                sign[numberField] = input.value;
                renderPreview();
            };
        });

        section.querySelector(".duplicate").onclick = () => {
            signs.splice(index + 1, 0, structuredClone(sign));
            render();
        };

        section.querySelector(".remove").onclick = () => {
            signs.splice(index, 1);
            render();
        };

        container.appendChild(section);
    });
}

// Generate signage and paginate

function fitText(element, minSize) {
    let size = parseFloat(
        getComputedStyle(element).fontSize
    );

    while (
        element.scrollWidth > element.clientWidth &&
        size > minSize
    ) {
        size -= 0.5;
        element.style.fontSize = size + "px";
    }
}

function renderPreview() {
    sessionStorage.setItem(
        "eecs-signs",
        JSON.stringify(signs)
    );

    const container = document.getElementById("pages");
    container.innerHTML = "";

    signs.forEach((sign, index) => {
        if (index % 2 === 0) {
            const page = document.createElement("div");
            page.className = "page";
            container.appendChild(page);
        }

        const element = document.createElement("div");
        element.className = "sign";

        element.innerHTML = `
            <img class="sign-banner"
                src="assets/uq-banner.jpg" alt="UQ banner">

            <div class="sign-content">
                <div class="school">
                    School of Electrical Engineering and Computer Science
                </div>
                <div class="discipline"></div>
                <div class="desk-label"></div>
                <div class="staff-name"></div>
                <div class="designation"></div>
                <div class="email"></div>
            </div>

            <div class="purple-block"></div>
        `;

        element.querySelector(".discipline").textContent =
            sign.discipline || "Discipline name";

        element.querySelector(".staff-name").textContent =
            sign.people[0].name || "Staff member's name";
        
        element.querySelector(".designation").textContent =
            sign.people[0].designation;

        element.querySelector(".email").textContent =
            sign.people[0].email || "Email address";

        element.querySelector(".desk-label").textContent = [
            sign.showRoomNumber ? sign.roomNumber : "",
            sign.showDeskNumber ? sign.deskNumber : ""
        ].filter(Boolean).join(" · ");

            container.lastElementChild.appendChild(element);
            
            fitText(element.querySelector(".staff-name"), 29);
            fitText(element.querySelector(".discipline"), 18);
            fitText(element.querySelector(".designation"), 16);
            fitText(element.querySelector(".email"), 16);
        });

    const pageCount = Math.ceil(signs.length / 2);

    document.getElementById("page-count").textContent =
        `${signs.length} sign(s) · ${pageCount} A4 page(s)`;
}

// Refresh the interface

function render() {
    renderInputs();
    renderPreview();
}

// Button actions

document.getElementById("add-sign").onclick = () => {
    signs.push(emptySign());
    render();
};

document.getElementById("reset").onclick = () => {
    signs = [emptySign()];
    render();
};

document.getElementById("print").onclick = () => {
    window.print();
};

// Initialise

render();

document.getElementById("about-link").addEventListener("click", () => {
  document.getElementById("about-dialog").showModal();
});