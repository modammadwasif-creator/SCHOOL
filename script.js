/* ============================================================
   TCMA - COMPLETE SHARED JAVASCRIPT
   Student Portal + Admin + Class Timetable
============================================================ */
const IS_LOCAL = ["localhost", "127.0.0.1"].includes(window.location.hostname);
const API_BASE = IS_LOCAL ? "http://127.0.0.1:8000/api" : "https://dukaan-pro.alwaysdata.net/school/api";
const STORAGE_BASE = IS_LOCAL ? "http://127.0.0.1:8000/storage/" : "https://dukaan-pro.alwaysdata.net/school/storage/";

function showToast(message, type = "error") {
    let box = document.getElementById("tcmaToastBox");
    if (!box) {
        box = document.createElement("div");
        box.id = "tcmaToastBox";
        box.style.cssText = "position:fixed;top:20px;right:20px;z-index:100000;display:flex;flex-direction:column;gap:10px;";
        document.body.appendChild(box);
        const style = document.createElement("style");
        style.textContent = "@keyframes tcmaToastIn{from{opacity:0;transform:translateX(40px)}to{opacity:1;transform:translateX(0)}} .tcma-toast{transition:transform .25s ease,box-shadow .25s ease;animation:tcmaToastIn .35s ease;} .tcma-toast:hover{transform:translateY(-3px) scale(1.02);box-shadow:0 18px 40px rgba(0,0,0,.25)!important;}";
        document.head.appendChild(style);
    }
    const toast = document.createElement("div");
    toast.className = "tcma-toast";
    const ok = type === "success";
    toast.style.cssText = `display:flex;align-items:center;gap:12px;background:${ok ? "#052e16" : "#450a0a"};color:#fff;padding:14px 18px;border-radius:14px;box-shadow:0 12px 32px rgba(0,0,0,.28);font-family:inherit;font-weight:600;max-width:360px;cursor:pointer;`;
    toast.innerHTML = `<span style="width:30px;height:30px;flex:0 0 30px;border-radius:50%;background:${ok ? "#22c55e" : "#ef4444"};display:flex;align-items:center;justify-content:center;font-size:17px;">${ok ? "✓" : "!"}</span><span>${message}</span>`;
    box.appendChild(toast);
    let timer = setTimeout(() => toast.remove(), 3500);
    toast.addEventListener("mouseenter", () => clearTimeout(timer));
    toast.addEventListener("mouseleave", () => { timer = setTimeout(() => toast.remove(), 1500); });
    toast.addEventListener("click", () => toast.remove());
}

function showConfirmModal(message, confirmText = "Delete") {
    return new Promise(resolve => {
        const overlay = document.createElement("div");
        overlay.style.cssText = "position:fixed;inset:0;background:rgba(6,24,48,.55);display:flex;align-items:center;justify-content:center;z-index:99999;padding:20px;";
        overlay.innerHTML = `<div style="background:#fff;border-radius:16px;max-width:420px;width:100%;padding:28px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.3);font-family:inherit;">
            <div style="width:56px;height:56px;border-radius:50%;background:#fee2e2;color:#dc2626;display:flex;align-items:center;justify-content:center;margin:0 auto 16px;font-size:26px;font-weight:700;">!</div>
            <h3 style="margin:0 0 8px;color:#0b2a4a;">Are you sure?</h3>
            <p style="margin:0 0 22px;color:#475569;">${message}</p>
            <div style="display:flex;gap:12px;justify-content:center;">
                <button id="tcmaConfirmCancel" style="padding:11px 22px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#334155;cursor:pointer;font-weight:600;">Cancel</button>
                <button id="tcmaConfirmOk" style="padding:11px 22px;border-radius:10px;border:none;background:#dc2626;color:#fff;cursor:pointer;font-weight:600;">${confirmText}</button>
            </div></div>`;
        document.body.appendChild(overlay);
        const done = value => { overlay.remove(); resolve(value); };
        overlay.querySelector("#tcmaConfirmCancel").onclick = () => done(false);
        overlay.querySelector("#tcmaConfirmOk").onclick = () => done(true);
        overlay.addEventListener("click", e => { if (e.target === overlay) done(false); });
    });
}
"use strict";

/* ============================================================
   SETTINGS
============================================================ */


const TCMA_CLASSES = [
    "Play Group",
    "ECED I",
    "ECED II",
    "Class 1",
    "Class 2",
    "Class 3",
    "Class 4",
    "Class 5",
    "Class 6",
    "Class 7",
    "Class 8",
    "Class 9",
    "Class 10"
];

const CATEGORY_NAMES = {
    announcements: "Announcements",
    exams: "Exams",
    results: "Results / Marks",
    attendance: "Attendance",
    achievements: "Achievements",
    homework: "Homework / Diary",
    remarks: "Teacher Remarks",
    importantDates: "Important Dates",
    notifications: "Notifications"
};

const STORAGE = {
    students: "tcmaStudents",
    updates: "tcmaClassUpdates",
    timetables: "tcma_timetables"
};


/* ============================================================
   TIMETABLE SETTINGS
============================================================ */

const TCMA_TIMETABLE_DAYS = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday"
];

const TCMA_TIMETABLE_PERIODS = [
    "Period 1",
    "Period 2",
    "Period 3",
    "Period 4"
];

const DEFAULT_TIMETABLE = {
    Monday: [
        "English",
        "Math",
        "Science",
        "Urdu"
    ],

    Tuesday: [
        "Math",
        "English",
        "Computer",
        "Science"
    ],

    Wednesday: [
        "Urdu",
        "Math",
        "English",
        "Science"
    ],

    Thursday: [
        "Science",
        "English",
        "Math",
        "Computer"
    ],

    Friday: [
        "English",
        "Math",
        "Urdu",
        "Activities"
    ]
};


/* ============================================================
   BASIC HELPERS
============================================================ */

function escapeHTML(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


function normalizeClassName(value) {

    return String(value || "")
        .trim()
        .replace(/\s+/g, " ")
        .toLowerCase();

}


/* ============================================================
   STUDENT STORAGE
============================================================ */

function getStudents() {

    try {

        const data =
            localStorage.getItem(STORAGE.students);

        if (!data) {
            return [];
        }

        const students = JSON.parse(data);

        return Array.isArray(students)
            ? students
            : [];

    } catch (error) {

        console.error(error);

        return [];

    }

}


function saveStudents(students) {

    localStorage.setItem(
        STORAGE.students,
        JSON.stringify(students)
    );

}


/* ============================================================
   CLASS UPDATE STORAGE
============================================================ */

let apiClassUpdates = [];

function mapApiClassUpdate(item) {
    return {
        id: String(item.id),
        className: item.class_name,
        category: item.category,
        subject: item.subject || "",
        details: item.details,
        date: (item.update_date || "").slice(0, 10),
        createdAt: item.created_at || ""
    };
}

async function loadClassUpdatesFromApi() {
    try {
        const response = await fetch(API_BASE + "/class-updates", {headers: {"Accept":"application/json"}});
        if (!response.ok) throw new Error("load failed");
        const data = await response.json();
        apiClassUpdates = data.map(mapApiClassUpdate);
    } catch (e) {
        apiClassUpdates = [];
    }
    if (document.getElementById("adminSavedUpdates")) renderAdminSavedUpdates();
    if (typeof searchAdminDiary === "function" && document.getElementById("adminDiaryResults")) searchAdminDiary();
    updateStats();
    return apiClassUpdates;
}

function getClassUpdates() {
    return apiClassUpdates;
}

function saveClassUpdates(updates) {
    apiClassUpdates = updates;
}


/* ============================================================
   TIMETABLE STORAGE
============================================================ */

function cloneDefaultTimetable() {

    const timetable = {};

    TCMA_TIMETABLE_DAYS.forEach(day => {

        timetable[day] = [
            ...DEFAULT_TIMETABLE[day]
        ];

    });

    return timetable;

}


let apiTimetables = {};

function getTimetables() {
    return apiTimetables;
}

function saveTimetables(timetables) {
    apiTimetables = timetables;
}

async function loadTimetablesFromApi() {
    try {
        const response = await fetch(API_BASE + "/timetables", {headers: {"Accept":"application/json"}});
        if (!response.ok) throw new Error("load failed");
        const rows = await response.json();
        rows.forEach(row => {
            if (!apiTimetables[row.class_name]) apiTimetables[row.class_name] = cloneDefaultTimetable();
            if (apiTimetables[row.class_name][row.day]) {
                apiTimetables[row.class_name][row.day][row.period_no - 1] = row.subject;
            }
        });
    } catch (e) {}
    const studentClass = document.getElementById("studentTimetableClass")?.value;
    if (studentClass && typeof renderStudentTimetable === "function") renderStudentTimetable(studentClass);
}

async function saveTimetableToApi(className, timetable) {
    const rows = [];
    TCMA_TIMETABLE_DAYS.forEach(day => {
        (timetable[day] || []).forEach((subject, index) => {
            if (subject) rows.push({day: day, period_no: index + 1, subject: subject});
        });
    });
    const response = await fetch(API_BASE + "/timetables/bulk", {
        method: "POST",
        headers: {"Accept":"application/json","Content-Type":"application/json","Authorization":"Bearer " + adminToken()},
        body: JSON.stringify({class_name: className, rows: rows})
    });
    if (!response.ok) throw new Error("save failed");
}


function ensureAllClassTimetables() {

    const timetables =
        getTimetables();

    let changed = false;

    TCMA_CLASSES.forEach(className => {

        if (
            !timetables[className] ||
            typeof timetables[className] !== "object"
        ) {

            timetables[className] =
                cloneDefaultTimetable();

            changed = true;

        }

    });

    if (changed) {
        saveTimetables(timetables);
    }

}


function getTimetableForClass(className) {

    ensureAllClassTimetables();

    const timetables =
        getTimetables();

    const foundClass =
        TCMA_CLASSES.find(item =>
            normalizeClassName(item) ===
            normalizeClassName(className)
        );

    if (!foundClass) {
        return cloneDefaultTimetable();
    }

    const timetable =
        timetables[foundClass];

    const safeTimetable = {};

    TCMA_TIMETABLE_DAYS.forEach(day => {

        safeTimetable[day] = [];

        for (
            let i = 0;
            i < TCMA_TIMETABLE_PERIODS.length;
            i++
        ) {

            safeTimetable[day][i] =
                timetable?.[day]?.[i] ||
                DEFAULT_TIMETABLE[day][i] ||
                "";

        }

    });

    return safeTimetable;

}


function saveTimetableForClass(
    className,
    timetable
) {

    const foundClass =
        TCMA_CLASSES.find(item =>
            normalizeClassName(item) ===
            normalizeClassName(className)
        );

    if (!foundClass) {
        return false;
    }

    const timetables =
        getTimetables();

    timetables[foundClass] =
        timetable;

    saveTimetables(timetables);

    return true;

}


/* ============================================================
   MENU
============================================================ */

function toggleMenu() {

    const nav =
        document.getElementById("mainNav");

    if (nav) {
        nav.classList.toggle("active");
    }

}


/* ============================================================
   MODALS
============================================================ */

function openModal(id) {

    const modal =
        document.getElementById(id);

    if (modal) {
        modal.classList.add("active");
    }

}


function closeModal(id) {

    const modal =
        document.getElementById(id);

    if (modal) {
        modal.classList.remove("active");
    }

}


function openGalleryImage(src) {

    const modal =
        document.getElementById("galleryModal");

    const image =
        document.getElementById(
            "galleryLargeImage"
        );

    if (!modal || !image) {
        return;
    }

    image.src = src;

    modal.classList.add("active");

}


function closeGalleryImage() {

    const modal =
        document.getElementById(
            "galleryModal"
        );

    if (modal) {
        modal.classList.remove("active");
    }

}


/* ============================================================
   STUDENT ID
============================================================ */

function generateStudentID() {

    const students =
        getStudents();

    let id;

    do {

        const number =
            Math.floor(
                100000 +
                Math.random() * 900000
            );

        id = `TCMA-${number}`;

    } while (
        students.some(
            student => student.id === id
        )
    );

    return id;

}


/* ============================================================
   PHOTO
============================================================ */

function getPhoto(file) {

    return new Promise(resolve => {

        if (!file) {

            resolve("");

            return;

        }

        const reader =
            new FileReader();

        reader.onload = function () {

            resolve(reader.result);

        };

        reader.onerror = function () {

            resolve("");

        };

        reader.readAsDataURL(file);

    });

}


function defaultAvatar(name) {

    const firstLetter =
        String(name || "S")
            .trim()
            .charAt(0)
            .toUpperCase() || "S";

    return `
        <div
            style="
                width:100%;
                height:100%;
                display:flex;
                align-items:center;
                justify-content:center;
                background:#e9f2fb;
                color:#1261a8;
                font-size:38px;
                font-weight:800;
            "
        >
            ${escapeHTML(firstLetter)}
        </div>
    `;

}


/* ============================================================
   CAMPUS SELECTOR
============================================================ */

function setupCampusSelector() {

    const applyFor =
        document.getElementById(
            "applyFor"
        );

    const campus =
        document.getElementById(
            "campus"
        );

    if (!applyFor || !campus) {
        return;
    }

    const campuses = [

        "Campus 1 - Kharadar Primary",

        "Campus 2 - Police Chowki",

        "Campus 3 - Moosalane",

        "Campus 4 - Punjabi Club",

        "Campus 5 - Kharadar Secondary"

    ];

    function updateCampus() {

        campus.innerHTML = `
            <option value="">
                Select Campus
            </option>
        `;

        if (
            applyFor.value ===
            "TCMA School"
        ) {

            campuses.forEach(item => {

                const option =
                    document.createElement(
                        "option"
                    );

                option.value = item;

                option.textContent = item;

                campus.appendChild(option);

            });

        }

    }

    applyFor.addEventListener(
        "change",
        updateCampus
    );

    updateCampus();

}


/* ============================================================
   ADMISSION FORM
============================================================ */

function mapApiStudent(saved, photo = "") {

    return {
        dbId: saved.id,
        id: saved.student_code,
        name: saved.name,
        father: saved.father_name || "",
        gender: saved.gender || "",
        className: saved.class_name,
        section: saved.section || "",
        school: "TCMA School",
        campus: saved.campus || "",
        phone: saved.phone || "",
        message: saved.message || "",
        photo: photo || (saved.photo_path
            ? STORAGE_BASE + saved.photo_path
            : ""),
        date: saved.admission_date || new Date().toISOString(),
        announcements: [],
        exams: [],
        results: [],
        achievements: [],
        homework: [],
        remarks: [],
        importantDates: [],
        notifications: [],
        attendance: {}
    };

}


function setupAdmissionForm() {

    const form =
        document.getElementById(
            "admissionForm"
        );

    if (!form) {
        return;
    }

    form.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();

            const studentName =
                document.getElementById(
                    "studentName"
                )?.value.trim();

            const fatherName =
                document.getElementById(
                    "fatherName"
                )?.value.trim();

            const gender =
                document.getElementById(
                    "gender"
                )?.value;

            const studentClass =
                document.getElementById(
                    "studentClass"
                )?.value;

            const section =
                document.getElementById(
                    "studentSection"
                )?.value.trim();

            const applyFor =
                document.getElementById(
                    "applyFor"
                )?.value;

            const campus =
                document.getElementById(
                    "campus"
                )?.value;

            const phone =
                document.getElementById(
                    "phone"
                )?.value.trim();

            const photoFile =
                document.getElementById(
                    "studentPhoto"
                )?.files?.[0];

            const message =
                document.getElementById(
                    "message"
                )?.value.trim();

            if (!studentName || !fatherName) {

                showFormMessage(
                    "successMessage",
                    "Please enter student and father name.",
                    "error"
                );

                return;

            }

            if (
                !TCMA_CLASSES.includes(
                    studentClass
                )
            ) {

                showFormMessage(
                    "successMessage",
                    "Please select a valid TCMA class.",
                    "error"
                );

                return;

            }

            if (
                applyFor !==
                "TCMA School"
            ) {

                showFormMessage(
                    "successMessage",
                    "Please select TCMA School.",
                    "error"
                );

                return;

            }

            if (!campus) {

                showFormMessage(
                    "successMessage",
                    "Please select a campus.",
                    "error"
                );

                return;

            }

            if (
                !/^03[0-9]{9}$/.test(phone)
            ) {

                showFormMessage(
                    "successMessage",
                    "Please enter a valid Pakistani phone number like 03XXXXXXXXX.",
                    "error"
                );

                return;

            }

            const photo =
                await getPhoto(photoFile);

            const formData = new FormData();
            formData.append("name", studentName);
            formData.append("father_name", fatherName);
            formData.append("gender", gender || "");
            formData.append("class_name", studentClass);
            formData.append("section", section || "");
            formData.append("campus", campus);
            formData.append("phone", phone);
            formData.append("message", message || "");

            if (photoFile) {
                formData.append("photo", photoFile);
            }

            let student;

            try {

                const response = await fetch(
                    API_BASE + "/students",
                    {
                        method: "POST",
                        headers: {
                            "Accept": "application/json"
                        },
                        body: formData
                    }
                );

                if (!response.ok) {
                    throw new Error("Admission could not be saved.");
                }

                const saved = await response.json();
                student = mapApiStudent(saved, photo);

            } catch (error) {

                console.error(error);

                showFormMessage(
                    "successMessage",
                    "Could not connect to the server. Please try again later.",
                    "error"
                );

                return;

            }

            showFormMessage(
                "successMessage",
                `Admission submitted successfully. Your Student ID is ${student.id}.`,
                "success"
            );

            form.reset();

            setupCampusSelector();

            updateStats();

            showIDCard(student);

            /* New admission: unlock the portal for this student */
            if (document.getElementById("studentVerificationGate")) {
                unlockStudentPortal(student);
            }

        }
    );

}


/* ============================================================
   FORM MESSAGE
============================================================ */

function showFormMessage(
    elementId,
    message,
    type = "success"
) {

    const element =
        document.getElementById(
            elementId
        );

    if (!element) {
        return;
    }

    element.textContent =
        message;

    element.className =
        "success-message show";

    if (type === "error") {

        element.style.background =
            "#fdecec";

        element.style.color =
            "#a51f1f";

    } else {

        element.style.background =
            "#e8f7ee";

        element.style.color =
            "#19703b";

    }

}


/* ============================================================
   ID CARD
============================================================ */

function showIDCard(student) {

    const card =
        document.getElementById(
            "idCard"
        );

    if (!card) {
        return;
    }

    const photoHTML =
        student.photo
            ? `
                <img
                    src="${student.photo}"
                    class="id-card-photo"
                    alt="Student Photo"
                >
            `
            : `
                <div
                    class="id-card-photo"
                >
                    ${defaultAvatar(student.name)}
                </div>
            `;

    card.innerHTML = `

        <div class="id-card">

            <div class="id-card-header">

                <img
                    src="logo.png"
                    alt="TCMA Logo"
                >

                <div>

                    <h3>
                        The Citizen Model Academy
                    </h3>

                    <small>
                        STUDENT ID CARD
                    </small>

                </div>

            </div>

            <div class="id-card-body">

                ${photoHTML}

                <div class="id-number">
                    ${escapeHTML(student.id)}
                </div>

                <div class="id-card-info">

                    <div>
                        <span>Student Name</span>
                        <span>
                            ${escapeHTML(student.name)}
                        </span>
                    </div>

                    <div>
                        <span>Father Name</span>
                        <span>
                            ${escapeHTML(student.father)}
                        </span>
                    </div>

                    <div>
                        <span>Class</span>
                        <span>
                            ${escapeHTML(student.className)}
                        </span>
                    </div>

                    <div>
                        <span>Section</span>
                        <span>
                            ${escapeHTML(
                                student.section || "-"
                            )}
                        </span>
                    </div>

                    <div>
                        <span>Campus</span>
                        <span>
                            ${escapeHTML(student.campus)}
                        </span>
                    </div>

                    <div>
                        <span>Phone</span>
                        <span>
                            ${escapeHTML(student.phone)}
                        </span>
                    </div>

                </div>

            </div>

        </div>

    `;

    openModal("idModal");

}


function downloadID() {

    const card =
        document.querySelector(
            "#idCard .id-card"
        );

    if (!card) {
        return;
    }

    loadHtml2Canvas()
        .then(() => {

            return html2canvas(
                card,
                {
                    scale: 2,
                    useCORS: true,
                    backgroundColor:
                        "#ffffff"
                }
            );

        })
        .then(canvas => {

            const link =
                document.createElement(
                    "a"
                );

            link.download =
                "TCMA-Student-ID.png";

            link.href =
                canvas.toDataURL(
                    "image/png"
                );

            link.click();

        })
        .catch(error => {

            console.error(error);

            showToast(
                "Unable to download ID card right now."
            );

        });

}


function loadHtml2Canvas() {

    if (window.html2canvas) {
        return Promise.resolve();
    }

    return new Promise(
        (resolve, reject) => {

            const script =
                document.createElement(
                    "script"
                );

            script.src =
                "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";

            script.onload =
                resolve;

            script.onerror =
                reject;

            document.head.appendChild(
                script
            );

        }
    );

}


function shareID() {

    const card =
        document.querySelector(
            "#idCard .id-card"
        );

    if (!card) {
        return;
    }

    if (!navigator.share) {

        downloadID();

        return;

    }

    loadHtml2Canvas()
        .then(() => {

            return html2canvas(
                card,
                {
                    scale: 2,
                    useCORS: true,
                    backgroundColor:
                        "#ffffff"
                }
            );

        })
        .then(canvas => {

            canvas.toBlob(blob => {

                const file =
                    new File(
                        [blob],
                        "TCMA-Student-ID.png",
                        {
                            type:
                                "image/png"
                        }
                    );

                if (
                    navigator.canShare &&
                    !navigator.canShare({
                        files: [file]
                    })
                ) {

                    navigator.share({
                        title:
                            "TCMA Student ID Card",
                        text:
                            "TCMA Student ID Card"
                    });

                    return;

                }

                navigator.share({
                    title:
                        "TCMA Student ID Card",
                    text:
                        "TCMA Student ID Card",
                    files: [file]
                });

            });

        });

}


/* ============================================================
   STUDENT LOGIN
============================================================ */

let lastLookupStudent = null;


function setupStudentLogin() {

    const form =
        document.getElementById(
            "studentLoginForm"
        );

    if (!form) {
        return;
    }

    form.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();

            const name =
                document.getElementById(
                    "loginStudentName"
                )?.value.trim();

            const father =
                document.getElementById(
                    "loginFatherName"
                )?.value.trim();

            const phone =
                document.getElementById(
                    "loginPhone"
                )?.value.trim();

            let student = null;

            try {

                const response = await fetch(
                    API_BASE + "/students/lookup",
                    {
                        method: "POST",
                        headers: {
                            "Accept": "application/json",
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            name: name,
                            father_name: father,
                            phone: phone
                        })
                    }
                );

                if (response.ok) {
                    const saved = await response.json();
                    let photoData = "";
                    if (saved.photo_path) {
                        try {
                            const photoResponse = await fetch(
                                STORAGE_BASE + saved.photo_path
                            );
                            if (photoResponse.ok) {
                                const blob = await photoResponse.blob();
                                photoData = await new Promise(resolve => {
                                    const reader = new FileReader();
                                    reader.onload = () => resolve(reader.result);
                                    reader.onerror = () => resolve("");
                                    reader.readAsDataURL(blob);
                                });
                            }
                        } catch (e) {}
                    }
                    student = mapApiStudent(saved, photoData);
                    lastLookupStudent = student;
                }

            } catch (error) {
                console.error(error);
            }

            const result =
                document.getElementById(
                    "studentLoginResult"
                );

            if (!student) {

                if (result) {

                    result.innerHTML = `

                        <div class="empty-state">

                            <i class="fa-solid fa-circle-exclamation"></i>

                            <p>
                                Student record not found.
                                Please check your name,
                                father name and phone.
                            </p>

                        </div>

                    `;

                }

                return;

            }

            if (result) {

                result.innerHTML = `

                    <div class="diary-card">

                        <h3>
                            ${escapeHTML(student.name)}
                        </h3>

                        <div class="diary-meta">

                            Student ID:
                            <strong>
                                ${escapeHTML(student.id)}
                            </strong>

                            <br>

                            Class:
                            ${escapeHTML(student.className)}

                        </div>

                        <button
                            class="btn btn-primary"
                            onclick="showIDCardById('${student.id}')"
                        >

                            <i class="fa-solid fa-id-card"></i>

                            Open ID Card

                        </button>

                    </div>

                `;

            }

            renderStudentProfile(
                student
            );

            loadStudentNotices(
                student
            );

            setStudentTimetableClass(
                student.className
            );

        }
    );

}


function showIDCardById(id) {

    const student =
        lastLookupStudent &&
        lastLookupStudent.id === id
            ? lastLookupStudent
            : getStudents().find(
                item =>
                    item.id === id
            );

    if (student) {
        showIDCard(student);
    }

}


/* ============================================================
   STUDENT PROFILE
============================================================ */

function renderStudentProfile(
    student
) {

    const container =
        document.getElementById(
            "studentProfileContent"
        );

    if (!container) {
        return;
    }

    container.innerHTML = `

        <div class="diary-card">

            <h3>
                ${escapeHTML(student.name)}
            </h3>

            <div class="diary-meta">
                Student ID:
                ${escapeHTML(student.id)}
            </div>

            <div class="id-card-info">

                <div>
                    <span>Father Name</span>
                    <span>
                        ${escapeHTML(student.father)}
                    </span>
                </div>

                <div>
                    <span>Gender</span>
                    <span>
                        ${escapeHTML(student.gender)}
                    </span>
                </div>

                <div>
                    <span>Class</span>
                    <span>
                        ${escapeHTML(student.className)}
                    </span>
                </div>

                <div>
                    <span>Section</span>
                    <span>
                        ${escapeHTML(
                            student.section || "-"
                        )}
                    </span>
                </div>

                <div>
                    <span>Campus</span>
                    <span>
                        ${escapeHTML(student.campus)}
                    </span>
                </div>

                <div>
                    <span>Phone</span>
                    <span>
                        ${escapeHTML(student.phone)}
                    </span>
                </div>

            </div>

        </div>

    `;

}


/* ============================================================
   STUDENT NOTICES
============================================================ */

function loadStudentNotices(
    student
) {

    const container =
        document.getElementById(
            "studentNotices"
        );

    if (!container) {
        return;
    }

    const updates =
        getClassUpdates()
            .filter(update =>

                normalizeClassName(
                    update.className
                ) ===
                normalizeClassName(
                    student.className
                )

            )
            .filter(update =>

                update.category ===
                    "announcements"

                ||

                update.category ===
                    "notifications"

                ||

                update.category ===
                    "importantDates"

            )
            .sort(
                (a, b) =>
                    new Date(b.date) -
                    new Date(a.date)
            );

    if (!updates.length) {

        container.innerHTML = `

            <div class="empty-state">

                <i class="fa-solid fa-bullhorn"></i>

                <p>
                    No notices available.
                </p>

            </div>

        `;

        return;

    }

    renderStudentNoticeList(
        container,
        updates
    );

}


function renderStudentNoticeList(
    container,
    updates
) {

    container.innerHTML =
        updates.map(update => `

            <div class="notice-card">

                <h3>
                    ${escapeHTML(
                        update.subject ||
                        CATEGORY_NAMES[
                            update.category
                        ]
                    )}
                </h3>

                <div class="diary-meta">

                    ${escapeHTML(update.date)}

                    ·

                    ${escapeHTML(
                        CATEGORY_NAMES[
                            update.category
                        ] ||
                        update.category
                    )}

                </div>

                <p>
                    ${escapeHTML(update.details)}
                </p>

            </div>

        `).join("");

}


/* ============================================================
   STUDENT CLASS TIMETABLE
============================================================ */

function setupStudentTimetable() {

    ensureAllClassTimetables();

    const section =
        document.getElementById(
            "timetable"
        );

    if (!section) {
        return;
    }

    section.innerHTML = `

        <div class="container">

            <div class="section-heading">

                <span>TIME TABLE</span>

                <h2>
                    Class Timetable
                </h2>

                <p>
                    Search your class to view
                    the latest timetable.
                </p>

            </div>


            <div
                class="diary-search-card"
                style="
                    margin-bottom:25px;
                    display:flex;
                    flex-wrap:wrap;
                    gap:12px;
                    align-items:end;
                "
            >

                <div
                    class="form-group"
                    style="flex:1;min-width:240px;"
                >

                    <label for="studentTimetableSearch">
                        Search / Select Class
                    </label>

                    <input
                        type="text"
                        id="studentTimetableSearch"
                        list="studentTimetableClassList"
                        placeholder="Enter class e.g. Class 7"
                        autocomplete="off"
                    >

                    <datalist
                        id="studentTimetableClassList"
                    >

                        ${TCMA_CLASSES.map(
                            className => `
                                <option value="${escapeHTML(className)}">
                            `
                        ).join("")}

                    </datalist>

                </div>


                <button
                    type="button"
                    class="btn btn-primary"
                    onclick="searchStudentTimetable()"
                >

                    <i class="fa-solid fa-magnifying-glass"></i>

                    View Timetable

                </button>

            </div>


            <div id="studentTimetableMessage"></div>


            <div id="studentTimetableContent"></div>

        </div>

    `;

    const savedClass =
        localStorage.getItem(
            "tcmaStudentTimetableClass"
        );

    if (
        savedClass &&
        TCMA_CLASSES.includes(savedClass)
    ) {

        setStudentTimetableClass(
            savedClass
        );

    } else {

        setStudentTimetableClass(
            TCMA_CLASSES[0]
        );

    }

}


function setStudentTimetableClass(
    className
) {

    const matchedClass =
        TCMA_CLASSES.find(item =>
            normalizeClassName(item) ===
            normalizeClassName(className)
        );

    if (!matchedClass) {
        return;
    }

    const input =
        document.getElementById(
            "studentTimetableSearch"
        );

    if (input) {
        input.value = matchedClass;
    }

    localStorage.setItem(
        "tcmaStudentTimetableClass",
        matchedClass
    );

    renderStudentTimetable(
        matchedClass
    );

}


function searchStudentTimetable() {

    const input =
        document.getElementById(
            "studentTimetableSearch"
        );

    const value =
        input?.value.trim();

    const matchedClass =
        TCMA_CLASSES.find(item =>
            normalizeClassName(item) ===
            normalizeClassName(value)
        );

    const message =
        document.getElementById(
            "studentTimetableMessage"
        );

    if (!matchedClass) {

        if (message) {

            message.innerHTML = `

                <div
                    class="error-message show"
                >

                    Please enter a valid TCMA class.

                </div>

            `;

        }

        return;

    }

    if (message) {
        message.innerHTML = "";
    }

    setStudentTimetableClass(
        matchedClass
    );

}


function renderStudentTimetable(
    className
) {

    const container =
        document.getElementById(
            "studentTimetableContent"
        );

    if (!container) {
        return;
    }

    const timetable =
        getTimetableForClass(
            className
        );

    container.innerHTML = `

        <div
            class="diary-card"
            style="margin-bottom:20px;"
        >

            <h3>
                ${escapeHTML(className)}
                Timetable
            </h3>

            <div class="diary-meta">

                Current timetable for
                ${escapeHTML(className)}

            </div>

        </div>


        <div class="table-wrapper">

            <table class="data-table">

                <thead>

                    <tr>

                        <th>Day</th>

                        ${TCMA_TIMETABLE_PERIODS.map(
                            period => `
                                <th>
                                    ${escapeHTML(period)}
                                </th>
                            `
                        ).join("")}

                    </tr>

                </thead>


                <tbody>

                    ${TCMA_TIMETABLE_DAYS.map(
                        day => `

                            <tr>

                                <td>
                                    <strong>
                                        ${escapeHTML(day)}
                                    </strong>
                                </td>

                                ${timetable[day]
                                    .map(
                                        subject => `
                                            <td>
                                                ${escapeHTML(subject)}
                                            </td>
                                        `
                                    )
                                    .join("")}

                            </tr>

                        `
                    ).join("")}

                </tbody>

            </table>

        </div>

    `;

}


/* ============================================================
   CLASS UPDATES - STUDENT
============================================================ */

function openClassUpdates(
    className
) {

    const modal =
        document.getElementById(
            "classUpdatesModal"
        );

    const content =
        document.getElementById(
            "classUpdatesContent"
        );

    if (!modal || !content) {
        return;
    }

    content.innerHTML = `

        <div class="section-heading">

            <span>CLASS UPDATE</span>

            <h2>
                ${escapeHTML(className)}
            </h2>

            <p>
                Verify your student information
                to view updates.
            </p>

        </div>

        <form
            id="verifyClassStudentForm"
            class="portal-form"
        >

            <div class="form-group">

                <label>
                    Student Name
                </label>

                <input
                    type="text"
                    id="verifyStudentName"
                    required
                >

            </div>

            <div class="form-group">

                <label>
                    Father Name
                </label>

                <input
                    type="text"
                    id="verifyFatherName"
                    required
                >

            </div>

            <div class="form-group">
                <label>Phone Number</label>
                <input type="tel" id="verifyStudentPhone" placeholder="03XXXXXXXXX" required>
            </div>

            <button
                type="submit"
                class="btn btn-primary"
            >

                <i class="fa-solid fa-user-check"></i>

                Verify Student

            </button>

        </form>

        <div id="verifyClassMessage"></div>

    `;

    modal.classList.add("active");

    const form =
        document.getElementById(
            "verifyClassStudentForm"
        );

    form.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            verifyClassStudent(
                className
            );

        }
    );

}


async function verifyClassStudent(
    clickedClass
) {

    const name =
        document.getElementById(
            "verifyStudentName"
        )?.value.trim();

    const father =
        document.getElementById(
            "verifyFatherName"
        )?.value.trim();

    const phone =
        document.getElementById(
            "verifyStudentPhone"
        )?.value.trim();

    const student =
        await lookupStudentFromApi(name, father, phone);

    const message =
        document.getElementById(
            "verifyClassMessage"
        );

    if (!student) {

        if (message) {

            message.innerHTML = `

                <div class="empty-state">

                    <p>
                        Student verification failed.
                    </p>

                </div>

            `;

        }

        return;

    }

    if (
        normalizeClassName(
            student.className
        ) !==
        normalizeClassName(
            clickedClass
        )
    ) {

        if (message) {

            message.innerHTML = `

                <div class="empty-state">

                    <p>
                        This student is not registered
                        in ${escapeHTML(clickedClass)}.
                    </p>

                </div>

            `;

        }

        return;

    }

    renderVerifiedClassUpdates(
        clickedClass,
        student
    );

}


function renderVerifiedClassUpdates(
    className,
    student
) {

    const content =
        document.getElementById(
            "classUpdatesContent"
        );

    if (!content) {
        return;
    }

    content.innerHTML = `

        <div class="section-heading">

            <span>VERIFIED</span>

            <h2>
                ${escapeHTML(className)}
            </h2>

            <p>
                Welcome ${escapeHTML(student.name)}.
            </p>

        </div>

        <div class="diary-search-card">

            <div class="form-group">

                <label>
                    Search Date
                </label>

                <input
                    type="date"
                    id="classUpdateDate"
                >

            </div>

            <button
                class="btn btn-primary"
                onclick="filterClassUpdates('${escapeHTML(className)}')"
            >
                Search
            </button>

            <button
                class="btn btn-outline"
                onclick="clearClassUpdateDate('${escapeHTML(className)}')"
            >
                Show All
            </button>

        </div>

        <div id="verifiedClassUpdateList"></div>

    `;

    renderClassUpdateList(
        getClassUpdates().filter(
            update =>
                normalizeClassName(
                    update.className
                ) ===
                normalizeClassName(
                    className
                )
        )
    );

}


function filterClassUpdates(
    className
) {

    const date =
        document.getElementById(
            "classUpdateDate"
        )?.value;

    let updates =
        getClassUpdates().filter(
            update =>
                normalizeClassName(
                    update.className
                ) ===
                normalizeClassName(
                    className
                )
        );

    if (date) {

        updates =
            updates.filter(
                update =>
                    update.date === date
            );

    }

    renderClassUpdateList(
        updates
    );

}


function clearClassUpdateDate(
    className
) {

    const input =
        document.getElementById(
            "classUpdateDate"
        );

    if (input) {
        input.value = "";
    }

    const updates =
        getClassUpdates().filter(
            update =>
                normalizeClassName(
                    update.className
                ) ===
                normalizeClassName(
                    className
                )
        );

    renderClassUpdateList(
        updates
    );

}


function renderClassUpdateList(
    updates
) {

    const container =
        document.getElementById(
            "verifiedClassUpdateList"
        );

    if (!container) {
        return;
    }

    updates.sort(
        (a, b) =>
            new Date(b.date) -
            new Date(a.date)
    );

    if (!updates.length) {

        container.innerHTML = `

            <div class="empty-state">

                <i class="fa-solid fa-folder-open"></i>

                <p>
                    No class updates found.
                </p>

            </div>

        `;

        return;

    }

    container.innerHTML =
        updates.map(update => `

            <div class="update-card">

                <h3>

                    ${escapeHTML(
                        update.subject ||
                        CATEGORY_NAMES[
                            update.category
                        ] ||
                        "Class Update"
                    )}

                </h3>

                <div class="update-meta">

                    ${escapeHTML(update.date)}

                    ·

                    ${escapeHTML(
                        CATEGORY_NAMES[
                            update.category
                        ] ||
                        update.category
                    )}

                </div>

                <div class="update-details">

                    ${escapeHTML(update.details)}

                </div>

            </div>

        `).join("");

}


/* ============================================================
   ADMIN LOGIN
============================================================ */

let apiStudents = [];

function adminToken() {
    return sessionStorage.getItem("tcmaAdminToken") || "";
}

function ensureAdminEmailField() {
    const passwordInput = document.getElementById("adminPassword");
    if (!passwordInput || document.getElementById("adminEmail")) return;
    const emailInput = document.createElement("input");
    emailInput.type = "email";
    emailInput.id = "adminEmail";
    emailInput.placeholder = "Admin email";
    emailInput.className = passwordInput.className;
    emailInput.style.marginBottom = "12px";
    passwordInput.parentNode.insertBefore(emailInput, passwordInput);
}

async function adminLogin() {
    ensureAdminEmailField();
    const email = document.getElementById("adminEmail")?.value.trim();
    const password = document.getElementById("adminPassword")?.value;
    const error = document.getElementById("loginError");
    try {
        const response = await fetch(API_BASE + "/login", {
            method: "POST",
            headers: {"Accept":"application/json","Content-Type":"application/json"},
            body: JSON.stringify({email: email, password: password})
        });
        if (!response.ok) throw new Error("login failed");
        const data = await response.json();
        sessionStorage.setItem("tcmaAdminToken", data.token);
        sessionStorage.setItem("tcmaAdmin", "true");
        if (error) error.classList.remove("show");
        checkAdminPage();
    } catch (e) {
        if (error) {
            error.textContent = "Incorrect email or password. Please try again.";
            error.classList.add("show");
        }
    }
}

function isAdminLoggedIn() {
    return sessionStorage.getItem("tcmaAdmin") === "true" && !!adminToken();
}

async function adminLogout() {
    try {
        await fetch(API_BASE + "/logout", {
            method: "POST",
            headers: {"Accept":"application/json","Authorization":"Bearer " + adminToken()}
        });
    } catch (e) {}
    sessionStorage.removeItem("tcmaAdmin");
    sessionStorage.removeItem("tcmaAdminToken");
    location.reload();
}

async function loadAdminStudents() {
    try {
        const response = await fetch(API_BASE + "/students", {
            headers: {"Accept":"application/json","Authorization":"Bearer " + adminToken()}
        });
        if (!response.ok) throw new Error("load failed");
        const data = await response.json();
        apiStudents = data.map(item => mapApiStudent(item));
    } catch (e) {
        apiStudents = [];
    }
    displayStudents(apiStudents);
    updateStats();
}


/* ============================================================
   ADMIN PAGE CHECK
============================================================ */

function checkAdminPage() {

    const pagePath =
        location.pathname.toLowerCase();

    const isAdminPage =
        pagePath.endsWith("admin.html") ||
        pagePath.endsWith("/admin");

    if (!isAdminPage) {
        return;
    }

    const loginSection =
        document.getElementById(
            "adminLoginSection"
        );

    const dashboard =
        document.getElementById(
            "adminDashboard"
        );

    if (!loginSection || !dashboard) {
        return;
    }

    ensureAdminEmailField();

    if (!isAdminLoggedIn()) {

        loginSection.classList.remove(
            "hidden"
        );

        dashboard.classList.add(
            "hidden"
        );

        return;

    }

    loginSection.classList.add(
        "hidden"
    );

    dashboard.classList.remove(
        "hidden"
    );

    updateStats();

    loadAdminStudents();

    renderAdminSavedUpdates();

    renderAdminDiaryResults(
        getClassUpdates().filter(
            update =>
                update.category ===
                "homework"
        )
    );

    setDefaultAdminDate();

    setupAdminTimetableManager();

}


/* ============================================================
   ADMIN STATS
============================================================ */

function updateStats() {

    const students =
        apiStudents;

    const updates =
        getClassUpdates();

    const diaries =
        updates.filter(
            item =>
                item.category ===
                "homework"
        );

    const total =
        document.getElementById(
            "totalStudents"
        );

    const tcma =
        document.getElementById(
            "tcmaStudents"
        );

    const totalDiaries =
        document.getElementById(
            "totalDiaries"
        );

    const totalUpdates =
        document.getElementById(
            "totalUpdates"
        );

    if (total) {
        total.textContent =
            students.length;
    }

    if (tcma) {

        tcma.textContent =
            students.filter(
                item =>
                    item.school ===
                    "TCMA School"
            ).length;

    }

    if (totalDiaries) {
        totalDiaries.textContent =
            diaries.length;
    }

    if (totalUpdates) {
        totalUpdates.textContent =
            updates.length;
    }

}


/* ============================================================
   ADMIN CATEGORY
============================================================ */

function openAdminCategory(
    category
) {

    if (!isAdminLoggedIn()) {

        showToast(
            "Please login as admin first."
        );

        return;

    }

    const editor =
        document.getElementById(
            "categoryEditorSection"
        );

    const title =
        document.getElementById(
            "selectedCategoryTitle"
        );

    const categoryInput =
        document.getElementById(
            "adminUpdateCategory"
        );

    if (
        !editor ||
        !title ||
        !categoryInput
    ) {
        return;
    }

    categoryInput.value =
        category;

    title.textContent =
        CATEGORY_NAMES[category] ||
        category;

    editor.classList.remove(
        "hidden"
    );

    editor.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    setDefaultAdminDate();

}


function closeCategoryEditor() {

    const editor =
        document.getElementById(
            "categoryEditorSection"
        );

    if (editor) {

        editor.classList.add(
            "hidden"
        );

    }

}


/* ============================================================
   SAVE CLASS UPDATE
============================================================ */

async function saveClassUpdate() {

    if (!isAdminLoggedIn()) {

        showToast(
            "Admin login required."
        );

        return;

    }

    const className =
        document.getElementById(
            "adminClassSelect"
        )?.value;

    const category =
        document.getElementById(
            "adminUpdateCategory"
        )?.value;

    const subject =
        document.getElementById(
            "adminUpdateSubject"
        )?.value
        .trim();

    const details =
        document.getElementById(
            "adminUpdateText"
        )?.value
        .trim();

    const date =
        document.getElementById(
            "adminUpdateDate"
        )?.value;

    if (
        !TCMA_CLASSES.includes(
            className
        )
    ) {

        showAdminMessage(
            "Please select a valid class.",
            "error"
        );

        return;

    }

    if (!category) {

        showAdminMessage(
            "Please select a category.",
            "error"
        );

        return;

    }

    if (!details) {

        showAdminMessage(
            "Please enter details.",
            "error"
        );

        return;

    }

    if (!date) {

        showAdminMessage(
            "Please select a date.",
            "error"
        );

        return;

    }

    try {
        const response = await fetch(API_BASE + "/class-updates", {
            method: "POST",
            headers: {"Accept":"application/json","Content-Type":"application/json","Authorization":"Bearer " + adminToken()},
            body: JSON.stringify({
                class_name: className,
                category: category,
                subject: subject || CATEGORY_NAMES[category],
                details: details,
                update_date: date
            })
        });
        if (!response.ok) throw new Error("save failed");
        const saved = await response.json();
        apiClassUpdates.unshift(mapApiClassUpdate(saved));
    } catch (e) {
        showAdminMessage("Could not save the update. Please check the backend and try again.", "error");
        return;
    }

    const subjectInput =
        document.getElementById(
            "adminUpdateSubject"
        );

    const detailsInput =
        document.getElementById(
            "adminUpdateText"
        );

    if (subjectInput) {
        subjectInput.value = "";
    }

    if (detailsInput) {
        detailsInput.value = "";
    }

    showAdminMessage(
        `${CATEGORY_NAMES[category]} saved successfully for ${className} on ${date}.`,
        "success"
    );

    renderAdminSavedUpdates();

    updateStats();

    if (
        category ===
        "homework"
    ) {
        searchAdminDiary();
    }

}


function showAdminMessage(
    text,
    type = "success"
) {

    const box =
        document.getElementById(
            "adminUpdateMessage"
        );

    if (!box) {
        return;
    }

    box.innerHTML = `

        <div
            class="${
                type === "error"
                    ? "error-message show"
                    : "success-message show"
            }"
        >

            ${escapeHTML(text)}

        </div>

    `;

}


/* ============================================================
   ADMIN SAVED UPDATES
============================================================ */

function renderAdminSavedUpdates() {

    const container =
        document.getElementById(
            "adminSavedUpdates"
        );

    if (!container) {
        return;
    }

    const updates =
        getClassUpdates()
            .sort(
                (a, b) =>
                    new Date(
                        b.createdAt ||
                        b.date
                    ) -
                    new Date(
                        a.createdAt ||
                        a.date
                    )
            );

    if (!updates.length) {

        container.innerHTML = `

            <div class="empty-state">

                <i class="fa-solid fa-folder-open"></i>

                <p>
                    No saved updates yet.
                </p>

            </div>

        `;

        return;

    }

    container.innerHTML =
        updates.map(update => `

            <div class="admin-item">

                <div class="admin-item-header">

                    <div>

                        <div class="admin-item-title">

                            ${escapeHTML(
                                update.subject ||
                                CATEGORY_NAMES[
                                    update.category
                                ]
                            )}

                        </div>

                        <div class="admin-item-meta">

                            ${escapeHTML(
                                update.className
                            )}

                            ·

                            ${escapeHTML(
                                update.date
                            )}

                            ·

                            ${escapeHTML(
                                CATEGORY_NAMES[
                                    update.category
                                ] ||
                                update.category
                            )}

                        </div>

                    </div>

                    <div
                        class="admin-item-actions"
                    >

                        <button
                            class="small-delete"
                            onclick="deleteClassUpdate('${update.id}')"
                        >

                            <i class="fa-solid fa-trash"></i>

                            Remove

                        </button>

                    </div>

                </div>

                <div class="update-details">

                    ${escapeHTML(
                        update.details
                    )}

                </div>

            </div>

        `).join("");

}


async function deleteClassUpdate(id) {
    if (!isAdminLoggedIn()) return;
    if (!(await showConfirmModal("This update will be permanently removed."))) return;
    try {
        const response = await fetch(API_BASE + "/class-updates/" + id, {
            method: "DELETE",
            headers: {"Accept":"application/json","Authorization":"Bearer " + adminToken()}
        });
        if (!response.ok) throw new Error("delete failed");
        apiClassUpdates = apiClassUpdates.filter(item => item.id !== String(id));
    } catch (e) {
        showToast("Could not delete the update. Please check the backend and try again.");
        return;
    }
    renderAdminSavedUpdates();
    searchAdminDiary();
    updateStats();
    showToast("Update deleted successfully.", "success");
}


/* ============================================================
   ADMIN DIARY SEARCH
============================================================ */

function searchAdminDiary() {

    const className =
        document.getElementById(
            "adminDiarySearchClass"
        )?.value;

    const date =
        document.getElementById(
            "adminDiarySearchDate"
        )?.value;

    let diaries =
        getClassUpdates().filter(
            update =>
                update.category ===
                "homework"
        );

    if (className) {

        diaries =
            diaries.filter(
                diary =>
                    normalizeClassName(
                        diary.className
                    ) ===
                    normalizeClassName(
                        className
                    )
            );

    }

    if (date) {

        diaries =
            diaries.filter(
                diary =>
                    diary.date ===
                    date
            );

    }

    renderAdminDiaryResults(
        diaries
    );

}


function showAllAdminDiaries() {

    const classInput =
        document.getElementById(
            "adminDiarySearchClass"
        );

    const dateInput =
        document.getElementById(
            "adminDiarySearchDate"
        );

    if (classInput) {
        classInput.value = "";
    }

    if (dateInput) {
        dateInput.value = "";
    }

    const diaries =
        getClassUpdates().filter(
            update =>
                update.category ===
                "homework"
        );

    renderAdminDiaryResults(
        diaries
    );

}


function renderAdminDiaryResults(
    diaries
) {

    const container =
        document.getElementById(
            "adminDiaryResults"
        );

    if (!container) {
        return;
    }

    diaries.sort(
        (a, b) =>
            new Date(b.date) -
            new Date(a.date)
    );

    if (!diaries.length) {

        container.innerHTML = `

            <div class="empty-state">

                <i class="fa-solid fa-book-open"></i>

                <p>
                    No diary found.
                </p>

            </div>

        `;

        return;

    }

    container.innerHTML = `

        <div class="diary-result-list">

            ${diaries.map(diary => `

                <div class="admin-item">

                    <div class="admin-item-header">

                        <div>

                            <div class="admin-item-title">

                                ${escapeHTML(
                                    diary.subject ||
                                    "Daily Diary"
                                )}

                            </div>

                            <div class="admin-item-meta">

                                Class:
                                ${escapeHTML(
                                    diary.className
                                )}

                                ·

                                Date:
                                ${escapeHTML(
                                    diary.date
                                )}

                            </div>

                        </div>

                        <button
                            class="small-delete"
                            onclick="deleteClassUpdate('${diary.id}')"
                        >

                            <i class="fa-solid fa-trash"></i>

                            Remove Diary

                        </button>

                    </div>

                    <div class="diary-details">

                        ${escapeHTML(
                            diary.details
                        )}

                    </div>

                </div>

            `).join("")}

        </div>

    `;

}


/* ============================================================
   STUDENT DIARY SEARCH
============================================================ */

function searchStudentDiary() {

    const className =
        document.getElementById(
            "studentDiaryClass"
        )?.value;

    const date =
        document.getElementById(
            "studentDiaryDate"
        )?.value;

    const container =
        document.getElementById(
            "studentDiaryResults"
        );

    if (!container) {
        return;
    }

    if (!className || !date) {

        container.innerHTML = `

            <div class="empty-state">

                <p>
                    Please select Class and Date.
                </p>

            </div>

        `;

        return;

    }

    const diaries =
        getClassUpdates()
            .filter(
                update =>
                    update.category ===
                    "homework"
            )
            .filter(
                update =>
                    normalizeClassName(
                        update.className
                    ) ===
                    normalizeClassName(
                        className
                    )
            )
            .filter(
                update =>
                    update.date ===
                    date
            );

    if (!diaries.length) {

        container.innerHTML = `

            <div class="empty-state">

                <i class="fa-solid fa-book-open"></i>

                <p>
                    No diary found for
                    ${escapeHTML(className)}
                    on
                    ${escapeHTML(date)}.
                </p>

            </div>

        `;

        return;

    }

    container.innerHTML = `

        <div class="diary-result-list">

            ${diaries.map(diary => `

                <div class="diary-card">

                    <h3>

                        ${escapeHTML(
                            diary.subject ||
                            "Daily Diary"
                        )}

                    </h3>

                    <div class="diary-meta">

                        Class:
                        ${escapeHTML(
                            diary.className
                        )}

                        ·

                        Date:
                        ${escapeHTML(
                            diary.date
                        )}

                    </div>

                    <div class="diary-details">

                        ${escapeHTML(
                            diary.details
                        )}

                    </div>

                </div>

            `).join("")}

        </div>

    `;

}


/* ============================================================
   ADMIN STUDENT DATABASE
============================================================ */

function displayStudents(
    students
) {

    const table =
        document.getElementById(
            "studentTable"
        );

    if (!table) {
        return;
    }

    if (!students.length) {

        table.innerHTML = `

            <tr>

                <td
                    colspan="7"
                    style="text-align:center"
                >

                    No students found.

                </td>

            </tr>

        `;

        return;

    }

    table.innerHTML =
        students.map(student => `

            <tr>

                <td>
                    <strong>
                        ${escapeHTML(
                            student.id
                        )}
                    </strong>
                </td>

                <td>
                    ${escapeHTML(
                        student.name
                    )}
                </td>

                <td>
                    ${escapeHTML(
                        student.father
                    )}
                </td>

                <td>
                    ${escapeHTML(
                        student.className
                    )}
                </td>

                <td>
                    ${escapeHTML(
                        student.phone
                    )}
                </td>

                <td>
                    ${escapeHTML(
                        student.campus
                    )}
                </td>

                <td>

                    <button
                        class="small-delete"
                        onclick="viewStudent('${student.id}')"
                    >
                        View
                    </button>

                    <button
                        class="small-delete"
                        onclick="deleteStudent('${student.id}')"
                    >
                        Delete
                    </button>

                </td>

            </tr>

        `).join("");

}


function searchStudents() {

    const query =
        document.getElementById(
            "searchStudent"
        )?.value
        .trim()
        .toLowerCase() || "";

    const students =
        apiStudents;

    if (!query) {

        displayStudents(
            students
        );

        return;

    }

    const filtered =
        students.filter(
            student =>

                [
                    student.id,
                    student.name,
                    student.father,
                    student.className,
                    student.phone,
                    student.campus
                ]
                    .join(" ")
                    .toLowerCase()
                    .includes(query)

        );

    displayStudents(
        filtered
    );

}


function clearStudentSearch() {

    const input =
        document.getElementById(
            "searchStudent"
        );

    if (input) {
        input.value = "";
    }

    displayStudents(
        apiStudents
    );

}


function filterStudents() {

    searchStudents();

}


function viewStudent(id) {

    const student =
        apiStudents.find(
            item =>
                item.id === id
        );

    if (student) {
        showIDCard(student);
    }

}


async function deleteStudent(id) {
    if (!isAdminLoggedIn()) return;
    if (!(await showConfirmModal("This student record will be permanently deleted."))) return;
    const student = apiStudents.find(item => item.id === id);
    if (!student || !student.dbId) return;
    try {
        const response = await fetch(API_BASE + "/students/" + student.dbId, {
            method: "DELETE",
            headers: {"Accept":"application/json","Authorization":"Bearer " + adminToken()}
        });
        if (!response.ok) throw new Error("delete failed");
        apiStudents = apiStudents.filter(item => item.id !== id);
        displayStudents(apiStudents);
        updateStats();
        showToast("Student deleted successfully.", "success");
    } catch (e) {
        showToast("Could not delete the student. Please check the backend and try again.");
    }
}


async function clearAllStudents() {
    if (!isAdminLoggedIn()) return;
    if (!apiStudents.length) { showToast("There are no student records."); return; }
    if (!(await showConfirmModal("ALL student records will be permanently deleted. This cannot be undone.", "Delete All"))) return;
    let deleted = 0;
    for (const student of [...apiStudents]) {
        try {
            const response = await fetch(API_BASE + "/students/" + student.dbId, {
                method: "DELETE",
                headers: {"Accept":"application/json","Authorization":"Bearer " + adminToken()}
            });
            if (response.ok) deleted++;
        } catch (e) {}
    }
    await loadAdminStudents();
    if (deleted > 0 && apiStudents.length === 0) {
        showToast("All students deleted successfully.", "success");
    } else if (deleted > 0) {
        showToast(deleted + " students deleted. Some records could not be deleted.");
    } else {
        showToast("Could not delete students. Please check the backend and try again.");
    }
}


/* ============================================================
   ADMIN TIMETABLE MANAGER
============================================================ */

function setupAdminTimetableManager() {

    if (!isAdminLoggedIn()) {
        return;
    }

    const dashboard =
        document.getElementById(
            "adminDashboard"
        );

    if (!dashboard) {
        return;
    }

    if (
        document.getElementById(
            "adminTimetableManager"
        )
    ) {
        return;
    }

    ensureAllClassTimetables();

    const section =
        document.createElement(
            "section"
        );

    section.id =
        "adminTimetableManager";

    section.style.marginTop =
        "30px";

    section.innerHTML = `

        <div class="section-heading">

            <span>TIME TABLE</span>

            <h2>
                Class Timetable Manager
            </h2>

            <p>
                Search a class, view its timetable,
                click Edit, change periods and save.
            </p>

        </div>


        <div
            class="diary-search-card"
            style="
                display:flex;
                flex-wrap:wrap;
                gap:12px;
                align-items:end;
                margin-bottom:25px;
            "
        >

            <div
                class="form-group"
                style="flex:1;min-width:250px;"
            >

                <label for="adminTimetableSearch">
                    Search / Select Class
                </label>

                <input
                    type="text"
                    id="adminTimetableSearch"
                    list="adminTimetableClassList"
                    placeholder="Enter class e.g. Class 7"
                    autocomplete="off"
                >

                <datalist
                    id="adminTimetableClassList"
                >

                    ${TCMA_CLASSES.map(
                        className => `
                            <option value="${escapeHTML(className)}">
                        `
                    ).join("")}

                </datalist>

            </div>


            <button
                type="button"
                class="btn btn-primary"
                onclick="searchAdminTimetable()"
            >

                <i class="fa-solid fa-magnifying-glass"></i>

                View Timetable

            </button>

        </div>


        <div
            id="adminTimetableMessage"
        ></div>


        <div
            id="adminTimetableContent"
        >

            <div class="empty-state">

                <i class="fa-solid fa-calendar-days"></i>

                <p>
                    Search a class to manage its timetable.
                </p>

            </div>

        </div>

    `;

    dashboard.appendChild(
        section
    );

}


function searchAdminTimetable() {

    if (!isAdminLoggedIn()) {

        showToast(
            "Admin login required."
        );

        return;

    }

    const input =
        document.getElementById(
            "adminTimetableSearch"
        );

    const value =
        input?.value.trim();

    const matchedClass =
        TCMA_CLASSES.find(item =>
            normalizeClassName(item) ===
            normalizeClassName(value)
        );

    const message =
        document.getElementById(
            "adminTimetableMessage"
        );

    if (!matchedClass) {

        if (message) {

            message.innerHTML = `

                <div
                    class="error-message show"
                >

                    Please enter a valid TCMA class.

                </div>

            `;

        }

        return;

    }

    if (message) {
        message.innerHTML = "";
    }

    input.value =
        matchedClass;

    renderAdminTimetableView(
        matchedClass
    );

}


function renderAdminTimetableView(
    className
) {

    const container =
        document.getElementById(
            "adminTimetableContent"
        );

    if (!container) {
        return;
    }

    const timetable =
        getTimetableForClass(
            className
        );

    container.innerHTML = `

        <div
            class="diary-card"
            style="margin-bottom:20px;"
        >

            <div
                style="
                    display:flex;
                    flex-wrap:wrap;
                    gap:15px;
                    align-items:center;
                    justify-content:space-between;
                "
            >

                <div>

                    <h3>
                        ${escapeHTML(className)}
                        Timetable
                    </h3>

                    <div class="diary-meta">

                        Current saved timetable

                    </div>

                </div>


                <button
                    type="button"
                    class="btn btn-primary"
                    onclick="editAdminTimetable('${escapeHTML(className)}')"
                >

                    <i class="fa-solid fa-pen-to-square"></i>

                    Edit Timetable

                </button>

            </div>

        </div>


        <div class="table-wrapper">

            <table class="data-table">

                <thead>

                    <tr>

                        <th>Day</th>

                        ${TCMA_TIMETABLE_PERIODS.map(
                            period => `
                                <th>
                                    ${escapeHTML(period)}
                                </th>
                            `
                        ).join("")}

                    </tr>

                </thead>


                <tbody>

                    ${TCMA_TIMETABLE_DAYS.map(
                        day => `

                            <tr>

                                <td>
                                    <strong>
                                        ${escapeHTML(day)}
                                    </strong>
                                </td>

                                ${timetable[day]
                                    .map(
                                        subject => `
                                            <td>
                                                ${escapeHTML(subject)}
                                            </td>
                                        `
                                    )
                                    .join("")}

                            </tr>

                        `
                    ).join("")}

                </tbody>

            </table>

        </div>

    `;

}


function editAdminTimetable(
    className
) {

    if (!isAdminLoggedIn()) {

        showToast(
            "Admin login required."
        );

        return;

    }

    const container =
        document.getElementById(
            "adminTimetableContent"
        );

    if (!container) {
        return;
    }

    const timetable =
        getTimetableForClass(
            className
        );

    container.innerHTML = `

        <div
            class="diary-card"
            style="margin-bottom:20px;"
        >

            <div
                style="
                    display:flex;
                    flex-wrap:wrap;
                    gap:15px;
                    align-items:center;
                    justify-content:space-between;
                "
            >

                <div>

                    <h3>
                        Edit ${escapeHTML(className)}
                        Timetable
                    </h3>

                    <div class="diary-meta">

                        Change any period below and
                        click Save / Upload Timetable.

                    </div>

                </div>

            </div>

        </div>


        <div class="table-wrapper">

            <table class="data-table">

                <thead>

                    <tr>

                        <th>Day</th>

                        ${TCMA_TIMETABLE_PERIODS.map(
                            period => `
                                <th>
                                    ${escapeHTML(period)}
                                </th>
                            `
                        ).join("")}

                    </tr>

                </thead>


                <tbody>

                    ${TCMA_TIMETABLE_DAYS.map(
                        day => {

                            const dayKey =
                                day.replace(
                                    /\s/g,
                                    ""
                                );

                            return `

                                <tr>

                                    <td>
                                        <strong>
                                            ${escapeHTML(day)}
                                        </strong>
                                    </td>

                                    ${timetable[day]
                                        .map(
                                            (
                                                subject,
                                                index
                                            ) => `

                                                <td>

                                                    <input
                                                        type="text"
                                                        id="adminTimetable${dayKey}${index + 1}"
                                                        value="${escapeHTML(subject)}"
                                                        style="
                                                            width:100%;
                                                            min-width:130px;
                                                            padding:10px;
                                                            border:1px solid #d8dee8;
                                                            border-radius:8px;
                                                        "
                                                    >

                                                </td>

                                            `
                                        )
                                        .join("")}

                                </tr>

                            `;

                        }
                    ).join("")}

                </tbody>

            </table>

        </div>


        <div
            style="
                display:flex;
                flex-wrap:wrap;
                gap:10px;
                margin-top:20px;
            "
        >

            <button
                type="button"
                class="btn btn-primary"
                onclick="saveAdminTimetable('${escapeHTML(className)}')"
            >

                <i class="fa-solid fa-cloud-arrow-up"></i>

                Save / Upload Timetable

            </button>


            <button
                type="button"
                class="btn btn-outline"
                onclick="renderAdminTimetableView('${escapeHTML(className)}')"
            >

                Cancel

            </button>


            <button
                type="button"
                class="btn btn-outline"
                onclick="resetAdminTimetable('${escapeHTML(className)}')"
            >

                <i class="fa-solid fa-rotate-left"></i>

                Reset This Class

            </button>

        </div>

    `;

}


async function saveAdminTimetable(
    className
) {

    if (!isAdminLoggedIn()) {

        showToast(
            "Admin login required."
        );

        return;

    }

    const timetable = {};

    TCMA_TIMETABLE_DAYS.forEach(
        day => {

            const dayKey =
                day.replace(
                    /\s/g,
                    ""
                );

            timetable[day] = [];

            for (
                let i = 1;
                i <=
                TCMA_TIMETABLE_PERIODS.length;
                i++
            ) {

                const input =
                    document.getElementById(
                        `adminTimetable${dayKey}${i}`
                    );

                timetable[day].push(
                    input
                        ? input.value.trim()
                        : ""
                );

            }

        }
    );

    saveTimetableForClass(
        className,
        timetable
    );

    try {
        await saveTimetableToApi(className, timetable);
    } catch (e) {
        showToast("Could not save the timetable. Please check the backend and try again.");
        return;
    }

    const message =
        document.getElementById(
            "adminTimetableMessage"
        );

    if (message) {

        message.innerHTML = `

            <div
                class="success-message show"
            >

                Timetable for
                <strong>
                    ${escapeHTML(className)}
                </strong>
                has been saved successfully.

            </div>

        `;

    }

    renderAdminTimetableView(
        className
    );

}


async function resetAdminTimetable(
    className
) {

    if (!isAdminLoggedIn()) {
        return;
    }

    if (!(await showConfirmModal(`Reset the ${className} timetable to the default timetable?`, "Reset"))) {
        return;
    }

    saveTimetableForClass(
        className,
        cloneDefaultTimetable()
    );

    try {
        await saveTimetableToApi(className, cloneDefaultTimetable());
    } catch (e) {
        showToast("Could not reset the timetable. Please check the backend and try again.");
        return;
    }

    const message =
        document.getElementById(
            "adminTimetableMessage"
        );

    if (message) {

        message.innerHTML = `

            <div
                class="success-message show"
            >

                ${escapeHTML(className)}
                timetable has been reset.

            </div>

        `;

    }

    renderAdminTimetableView(
        className
    );

}


/* ============================================================
   ADMIN DATE
============================================================ */

function setDefaultAdminDate() {

    const input =
        document.getElementById(
            "adminUpdateDate"
        );

    if (
        input &&
        !input.value
    ) {

        const today =
            new Date();

        const year =
            today.getFullYear();

        const month =
            String(
                today.getMonth() + 1
            ).padStart(
                2,
                "0"
            );

        const day =
            String(
                today.getDate()
            ).padStart(
                2,
                "0"
            );

        input.value =
            `${year}-${month}-${day}`;

    }

}


/* ============================================================
   YEAR
============================================================ */

function setCurrentYear() {

    const year =
        document.getElementById(
            "currentYear"
        );

    if (year) {

        year.textContent =
            new Date().getFullYear();

    }

}


/* ============================================================
   ESC KEY
============================================================ */

document.addEventListener(
    "keydown",
    function (event) {

        if (
            event.key !==
            "Escape"
        ) {
            return;
        }

        closeModal(
            "classUpdatesModal"
        );

        closeModal(
            "idModal"
        );

        closeGalleryImage();

    }
);


/* ============================================================
   CLICK OUTSIDE MODAL
============================================================ */

document.addEventListener(
    "click",
    function (event) {

        const modals =
            document.querySelectorAll(
                ".modal-overlay"
            );

        modals.forEach(modal => {

            if (
                event.target ===
                modal
            ) {

                modal.classList.remove(
                    "active"
                );

            }

        });

    }
);


/* ============================================================
   STUDENT PORTAL - VERIFICATION & SERVICES
============================================================ */

let verifiedStudent = null;


function cleanName(value) {

    return String(value || "")
        .trim()
        .replace(/\s+/g, " ")
        .toLowerCase();

}


async function lookupStudentFromApi(name, father, phone) {
    try {
        const response = await fetch(API_BASE + "/students/lookup", {
            method: "POST",
            headers: {"Accept":"application/json","Content-Type":"application/json"},
            body: JSON.stringify({name: name, father_name: father, phone: phone})
        });
        if (!response.ok) return null;
        return mapApiStudent(await response.json());
    } catch (e) { return null; }
}

function findStudentByName(name, father) {

    return getStudents().find(item =>
        cleanName(item.name) === cleanName(name) &&
        cleanName(item.father) === cleanName(father)
    );

}


function openPortalSection(id) {

    const target =
        document.getElementById(id);

    if (!target) {
        return;
    }

    document
        .querySelectorAll(".tcma-service-section")
        .forEach(section => {

            section.classList.toggle(
                "tcma-section-open",
                section === target
            );

        });

    target.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


function unlockStudentPortal(student) {

    verifiedStudent = student;

    document
        .getElementById("studentVerificationGate")
        ?.classList.add("tcma-portal-hidden");

    document
        .querySelectorAll(
            ".tcma-portal-dashboard, #tcmaPortalStatus"
        )
        .forEach(element => {

            element.classList.remove("tcma-portal-hidden");
            element.classList.add("tcma-portal-active");

        });

    const nameLabel =
        document.getElementById("tcmaVerifiedStudentName");

    if (nameLabel) {
        nameLabel.textContent =
            ` - ${student.name} (${student.className})`;
    }

    renderStudentProfile(student);

    document
        .querySelector("#studentProfile .profile-search-card")
        ?.classList.add("tcma-portal-hidden");

    loadStudentNotices(student);

    setStudentTimetableClass(student.className);

    const diaryClass =
        document.getElementById("studentDiaryClass");

    if (diaryClass) {
        diaryClass.value = student.className;
    }

}


function setupStudentVerification() {

    const form =
        document.getElementById("tcmaVerificationForm");

    if (!form) {
        return;
    }

    if (!document.getElementById("tcmaVerifyStudentPhone")) {
        const phoneGroup = document.createElement("div");
        phoneGroup.className = "form-group";
        phoneGroup.innerHTML = '<label>Phone Number *</label><input type="tel" id="tcmaVerifyStudentPhone" placeholder="03XXXXXXXXX" required>';
        const submitButton = form.querySelector('button[type="submit"]');
        if (submitButton) form.insertBefore(phoneGroup, submitButton);
        else form.appendChild(phoneGroup);
    }

    form.addEventListener("submit", async function (event) {

        event.preventDefault();

        const name =
            document.getElementById("tcmaVerifyStudentName")
                .value.trim();

        const father =
            document.getElementById("tcmaVerifyFatherName")
                .value.trim();

        const phone =
            document.getElementById("tcmaVerifyStudentPhone")
                ?.value.trim();

        if (!name || !father || !phone) {

            showFormMessage(
                "tcmaVerificationMessage",
                "Please enter student name, father name and phone number.",
                "error"
            );

            return;

        }

        const student =
            await lookupStudentFromApi(name, father, phone);

        if (student) {

            unlockStudentPortal(student);

            document
                .querySelector(".tcma-portal-dashboard")
                ?.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

            return;

        }

        /* Not registered: open the admission form */

        showFormMessage(
            "tcmaVerificationMessage",
            "Student record not found. Please fill in the Admission Form below.",
            "error"
        );

        document.getElementById("studentName").value = name;
        document.getElementById("fatherName").value = father;

        openPortalSection("admission");

    });

}


function setupPortalServices() {

    document
        .querySelectorAll("[data-service-target]")
        .forEach(link => {

            link.addEventListener("click", function (event) {

                event.preventDefault();

                const target =
                    link.dataset.serviceTarget;

                document
                    .getElementById("mainNav")
                    ?.classList.remove("active");

                if (!verifiedStudent && target !== "admission") {

                    document
                        .getElementById("studentVerificationGate")
                        ?.scrollIntoView({
                            behavior: "smooth",
                            block: "start"
                        });

                    showFormMessage(
                        "tcmaVerificationMessage",
                        "Please verify your Student Name and Father Name first.",
                        "error"
                    );

                    return;

                }

                openPortalSection(target);

            });

        });

}


/* ============================================================
   INITIALIZATION
============================================================ */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        ensureAllClassTimetables();

        setupCampusSelector();

        setupAdmissionForm();
        loadClassUpdatesFromApi();
        loadTimetablesFromApi();

        setupStudentLogin();

        setupStudentVerification();

        setupPortalServices();

        setupStudentTimetable();

        checkAdminPage();

        setCurrentYear();

    }
);


/* ============================================================
   TCMA GALLERY SLIDER
============================================================ */

const tcmaGalleryImages = [

    "school-1.jpg",
    "school-2.jpg",
    "school-3.jpg",
    "school-4.jpg",
    "school-5.jpg",
    "logo.png",
    "https://i.ibb.co/hxJ1QXNh/3.png",
    "https://i.ibb.co/cKKMbbx8/4.png",
    "https://i.ibb.co/DfNBGYqK/5.png",
    "https://i.ibb.co/NgCQ2k7Y/6.png",
    "https://i.ibb.co/mVVzYC7M/7.png",
    "https://i.ibb.co/d0Gd6m9v/8.png",
    "https://i.ibb.co/0RMKcmbK/9.png",
    "https://i.ibb.co/1fqnbCSF/10.png",
    "https://i.ibb.co/1fqnbCSF/10.png",
    "https://i.ibb.co/0yy7SGsq/11.png",
    "https://i.ibb.co/YFwwP590/12.png",
    "https://i.ibb.co/cKBB3Dt2/13.png",
    "https://i.ibb.co/7dzm6NXv/14.png",
    "https://i.ibb.co/R4Db6bfT/15.png",
    "https://i.ibb.co/pvv5nBkr/16.png",
    "https://i.ibb.co/N2qYyz3k/17.png",
    "https://i.ibb.co/CKHVVCmm/18.png",
    "https://i.ibb.co/Mkprfs8C/19.png",
    "https://i.ibb.co/nND7vfsn/20.png",
    "https://i.ibb.co/VpxMvY8M/21.png",
    "https://i.ibb.co/cXxftL8y/22.png",
    "https://i.ibb.co/2Y6KKSkc/23.png",
    "https://i.ibb.co/Q30BHXhC/24.png",
    "https://i.ibb.co/8njMT8nV/25.png",
    "https://i.ibb.co/s9qxL7z9/26.png",
    "https://i.ibb.co/gFTYFqpD/27.png",
    "https://i.ibb.co/BVhJNQpf/28.png",
    "https://i.ibb.co/dJc7QRVF/29.png",
    "https://i.ibb.co/jkWRnp1W/30.png",
    "https://i.ibb.co/ds3JzWJv/31.png",
    "https://i.ibb.co/ZzSk8Z1g/32.png"

];

let currentGalleryIndex = 0;


function updateGalleryImage() {

    const image =
        document.getElementById(
            "tcmaGalleryImage"
        );

    const currentNumber =
        document.getElementById(
            "galleryCurrentNumber"
        );

    const totalNumber =
        document.getElementById(
            "galleryTotalNumber"
        );

    if (!image) {
        return;
    }

    image.style.opacity = "0";

    setTimeout(() => {

        image.src =
            tcmaGalleryImages[
                currentGalleryIndex
            ];

        image.style.opacity = "1";

    }, 150);

    if (currentNumber) {

        currentNumber.textContent =
            currentGalleryIndex + 1;

    }

    if (totalNumber) {

        totalNumber.textContent =
            tcmaGalleryImages.length;

    }

}


function nextGalleryImage() {

    currentGalleryIndex++;

    if (
        currentGalleryIndex >=
        tcmaGalleryImages.length
    ) {

        currentGalleryIndex = 0;

    }

    updateGalleryImage();

}


function previousGalleryImage() {

    currentGalleryIndex--;

    if (
        currentGalleryIndex < 0
    ) {

        currentGalleryIndex =
            tcmaGalleryImages.length - 1;

    }

    updateGalleryImage();

}


document.addEventListener(
    "keydown",
    function (event) {

        const gallery =
            document.getElementById(
                "gallery"
            );

        if (!gallery) {
            return;
        }

        if (
            event.key ===
            "ArrowRight"
        ) {

            nextGalleryImage();

        }

        if (
            event.key ===
            "ArrowLeft"
        ) {

            previousGalleryImage();

        }

    }
);


document.addEventListener(
    "DOMContentLoaded",
    function () {

        const totalNumber =
            document.getElementById(
                "galleryTotalNumber"
            );

        if (totalNumber) {

            totalNumber.textContent =
                tcmaGalleryImages.length;

        }

    }
);


/* ============================================================
   TCMA - FX LAYER
   Animations + 3D look. script.js ko modify nahi karta.
   Pages: index.html (full), student.html / admin.html (light).
============================================================ */

(function () {
    "use strict";

    var reduceMotion = window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var canHover = window.matchMedia &&
        window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    function $(sel, ctx) { return (ctx || document).querySelector(sel); }
    function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

    function ready(fn) {
        if (document.readyState !== "loading") fn();
        else document.addEventListener("DOMContentLoaded", fn);
    }

    ready(function () {
        document.documentElement.classList.add("fx");

        // Full animations sirf home page par (jahan .hero hai).
        // student.html / admin.html par sirf halka polish + tilt.
        var isHome = !!$(".hero");

        try { progressBar(); } catch (e) {}
        try { headerEffects(); } catch (e) {}
        try { setupLoader(); } catch (e) {}
        if (isHome) {
            try { splitHeroTitle(); } catch (e) {}
            try { scrollReveal(); } catch (e) {}
            try { counters(); } catch (e) {}
            try { galleryFlip(); } catch (e) {}
        }
        try { tilt3D(); } catch (e) {}
        if (isHome) {
            try { hero3D(); } catch (e) {}
        }
    });

    /* ---------- Loader ---------- */

    function setupLoader() {
        var loader = $(".fx-loader");
        if (!loader) return;

        var hidden = false;

        function hide() {
            if (hidden) return;
            hidden = true;
            loader.classList.add("done");
            setTimeout(function () {
                if (loader.parentNode) loader.parentNode.removeChild(loader);
            }, 900);
        }

        if (document.readyState === "complete") {
            setTimeout(hide, 350);
        } else {
            window.addEventListener("load", function () { setTimeout(hide, 350); });
        }

        setTimeout(hide, 2200); // failsafe
    }

    /* ---------- Scroll progress ---------- */

    function progressBar() {
        var bar = document.createElement("div");
        bar.className = "fx-progress";
        document.body.appendChild(bar);

        var ticking = false;

        function update() {
            var h = document.documentElement.scrollHeight - window.innerHeight;
            var p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
            bar.style.transform = "scaleX(" + p + ")";
            ticking = false;
        }

        window.addEventListener("scroll", function () {
            if (!ticking) { ticking = true; requestAnimationFrame(update); }
        }, { passive: true });

        update();
    }

    /* ---------- Header + active nav link ---------- */

    function headerEffects() {
        var header = $(".header");
        if (header) {
            var onScroll = function () {
                header.classList.toggle("scrolled", window.scrollY > 30);
            };
            window.addEventListener("scroll", onScroll, { passive: true });
            onScroll();
        }

        var links = $$('.nav a[href^="#"]');
        if (!links.length || !("IntersectionObserver" in window)) return;

        var map = {};
        links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });

        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting && map[en.target.id]) {
                    links.forEach(function (l) { l.classList.remove("fx-active"); });
                    map[en.target.id].classList.add("fx-active");
                }
            });
        }, { rootMargin: "-45% 0px -50% 0px" });

        Object.keys(map).forEach(function (id) {
            var s = document.getElementById(id);
            if (s) io.observe(s);
        });
    }

    /* ---------- Hero headline: letter by letter 3D ---------- */

    function splitHeroTitle() {
        var h2 = $(".hero h2");
        if (!h2 || h2.getAttribute("data-fx-split")) return;

        var text = h2.textContent.replace(/\s+/g, " ").trim();
        h2.setAttribute("data-fx-split", "1");
        h2.setAttribute("aria-label", text);
        h2.textContent = "";

        var idx = 0;

        text.split(" ").forEach(function (word) {
            var w = document.createElement("span");
            w.className = "w";
            w.setAttribute("aria-hidden", "true");

            word.split("").forEach(function (ch) {
                var c = document.createElement("span");
                c.className = "c";
                c.style.setProperty("--i", idx++);
                c.textContent = ch;
                w.appendChild(c);
            });

            h2.appendChild(w);
        });

        var hero = $(".hero");
        if (hero && !$(".fx-scroll-cue", hero)) {
            var cue = document.createElement("div");
            cue.className = "fx-scroll-cue";
            hero.appendChild(cue);
        }
    }

    /* ---------- Scroll reveal ---------- */

    function scrollReveal() {
        var groups = [
            [".section-heading", null],
            [".about-image", "from-left"],
            [".about-content", "from-right"],
            [".stat-box", null],
            [".info-card", null],
            [".classes-box-header", null],
            [".class-card", null],
            [".classes-box-footer", null],
            [".campus-card", null],
            [".map-button-wrap", null],
            [".tcma-gallery-slider", null],
            [".gallery-counter", null],
            [".contact-card", null]
        ];

        var targets = [];

        groups.forEach(function (g) {
            var els = $$(g[0]);
            els.forEach(function (el, i) {
                el.classList.add("fx-reveal");
                if (g[1]) el.classList.add(g[1]);
                // stagger: grid ke andar index ke hisab se delay
                var parent = el.parentElement;
                var siblings = parent ? $$(g[0], parent) : [el];
                var pos = Math.max(0, siblings.indexOf(el));
                var col = g[0] === ".class-card" ? pos % 4 + Math.floor(pos / 4) * 0.5 : pos;
                el.style.setProperty("--d", Math.min(col * 90, 700) + "ms");
                targets.push(el);
            });
        });

        if (!("IntersectionObserver" in window) || reduceMotion) {
            targets.forEach(function (el) { el.classList.add("in"); });
            return;
        }

        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) {
                    en.target.classList.add("in");
                    io.unobserve(en.target);
                }
            });
        }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

        targets.forEach(function (el) { io.observe(el); });

        // failsafe: agar kuch observer miss kare to 4s baad sab dikhao
        setTimeout(function () {
            targets.forEach(function (el) {
                var r = el.getBoundingClientRect();
                if (r.top < window.innerHeight) el.classList.add("in");
            });
        }, 4000);
    }

    /* ---------- Number counters ---------- */

    function counters() {
        var items = $$(".stat-box strong").filter(function (el) {
            return /^\d+$/.test(el.textContent.trim());
        });

        if (!items.length) return;

        function run(el) {
            var end = parseInt(el.textContent.trim(), 10);
            var start = null;
            var dur = 1400;

            function step(ts) {
                if (start === null) start = ts;
                var p = Math.min(1, (ts - start) / dur);
                var eased = 1 - Math.pow(1 - p, 4);
                el.textContent = Math.round(end * eased);
                if (p < 1) requestAnimationFrame(step);
                else el.textContent = end;
            }

            el.textContent = "0";
            requestAnimationFrame(step);
        }

        if (reduceMotion || !("IntersectionObserver" in window)) return;

        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) {
                    run(en.target);
                    io.unobserve(en.target);
                }
            });
        }, { threshold: 0.6 });

        items.forEach(function (el) { io.observe(el); });
    }

    /* ---------- Gallery: 3D flip on image change ---------- */

    function galleryFlip() {
        var img = document.getElementById("tcmaGalleryImage");
        if (!img || !("MutationObserver" in window)) return;

        new MutationObserver(function () {
            img.classList.remove("fx-flip");
            void img.offsetWidth; // animation restart
            img.classList.add("fx-flip");
        }).observe(img, { attributes: true, attributeFilter: ["src"] });
    }

    /* ---------- 3D tilt (event delegation, dynamic cards bhi) ---------- */

    var TILT_SEL = [
        ".stat-box", ".info-card", ".class-card", ".campus-card",
        ".contact-card", ".about-image", ".portal-menu-card"
    ].join(",");

    var GLARE_SEL = [
        ".stat-box", ".info-card", ".class-card", ".campus-card", ".contact-card"
    ].join(",");

    function tilt3D() {
        // initial classes
        $$(TILT_SEL).forEach(function (el) {
            el.classList.add("fx-3d");
            if (el.matches(GLARE_SEL)) el.classList.add("fx-glare");
        });

        if (!canHover || reduceMotion) return;

        var current = null;
        var raf = null;
        var last = null;

        function reset(el) {
            if (!el) return;
            el.classList.remove("fx-tilting");
            el.style.transform = "";
        }

        function apply() {
            raf = null;
            if (!current || !last) return;

            var r = current.getBoundingClientRect();
            var px = (last.x - r.left) / r.width;
            var py = (last.y - r.top) / r.height;
            var max = current.classList.contains("about-image") ? 6 : 11;
            var ry = (px - 0.5) * max * 2;
            var rx = (0.5 - py) * max * 2;
            var lift = current.classList.contains("about-image") ? 0 : -6;

            current.style.transform =
                "perspective(900px) rotateX(" + rx.toFixed(2) + "deg) rotateY(" +
                ry.toFixed(2) + "deg) translateY(" + lift + "px) scale3d(1.02,1.02,1.02)";
            current.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
            current.style.setProperty("--my", (py * 100).toFixed(1) + "%");
        }

        document.addEventListener("pointermove", function (e) {
            if (e.pointerType && e.pointerType !== "mouse") return;

            var el = e.target.closest ? e.target.closest(TILT_SEL) : null;

            if (el !== current) {
                reset(current);
                current = el;
                if (current) {
                    current.classList.add("fx-3d");
                    if (current.matches(GLARE_SEL)) current.classList.add("fx-glare");
                    current.classList.add("fx-tilting");
                }
            }

            if (!current) return;

            last = { x: e.clientX, y: e.clientY };
            if (!raf) raf = requestAnimationFrame(apply);
        }, { passive: true });

        document.addEventListener("pointerleave", function () {
            reset(current);
            current = null;
        });

        window.addEventListener("blur", function () {
            reset(current);
            current = null;
        });
    }

    /* ---------- HERO 3D (Three.js) ---------- */

    function hero3D() {
        var hero = $(".hero");
        if (!hero) return;

        // CSS orbs (hamesha, WebGL ho ya na ho)
        ["o1", "o2", "o3"].forEach(function (cls) {
            var o = document.createElement("span");
            o.className = "fx-orb " + cls;
            hero.insertBefore(o, hero.firstChild);
        });

        // 3D cap ab band hai (navy-gold photo wala design). Wapas chahiye to true kar do.
        var HERO_3D = false;
        if (!HERO_3D || reduceMotion || window.innerWidth < 800) return;

        // kamzor phone / data-saver par 3D nahi (CSS orbs kafi hain)
        var lowEnd = (navigator.connection && navigator.connection.saveData) ||
            (navigator.deviceMemory && navigator.deviceMemory <= 2);
        if (lowEnd) return;

        function loadThree() {
            var s = document.createElement("script");
            s.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
            s.async = true;
            s.onload = function () {
                try { buildScene(hero); } catch (err) { /* WebGL nahi chala: CSS orbs kafi hain */ }
            };
            document.head.appendChild(s);
        }

        // mobile par page pehle fast khule, 3D baad mein
        if (window.innerWidth < 800 && "requestIdleCallback" in window) {
            window.requestIdleCallback(loadThree, { timeout: 3000 });
        } else {
            loadThree();
        }
    }

    function buildScene(hero) {
        var THREE = window.THREE;
        if (!THREE) return;

        var wrap = document.createElement("div");
        wrap.className = "hero-3d";
        hero.appendChild(wrap);

        var renderer;
        try {
            renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
        } catch (e) {
            wrap.remove();
            return;
        }

        var mobile = window.innerWidth < 900;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.8));
        wrap.appendChild(renderer.domElement);

        var scene = new THREE.Scene();
        var camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
        camera.position.set(0, 0.4, 11);

        /* lights */
        scene.add(new THREE.AmbientLight(0xffffff, 0.65));

        var key = new THREE.DirectionalLight(0xbfdcff, 1.15);
        key.position.set(5, 7, 6);
        scene.add(key);

        var goldLight = new THREE.PointLight(0xf5b82e, 1.3, 40);
        goldLight.position.set(-6, -3, 5);
        scene.add(goldLight);

        var blueLight = new THREE.PointLight(0x4ca7ff, 1.6, 40);
        blueLight.position.set(6, -4, 4);
        scene.add(blueLight);

        var rig = new THREE.Group();
        scene.add(rig);

        /* ---- graduation cap ---- */
        var cap = new THREE.Group();

        var navy = new THREE.MeshStandardMaterial({ color: 0x0b2a5b, metalness: 0.35, roughness: 0.32 });
        var navy2 = new THREE.MeshStandardMaterial({ color: 0x123a73, metalness: 0.3, roughness: 0.4 });
        var gold = new THREE.MeshStandardMaterial({ color: 0xf5b82e, metalness: 0.85, roughness: 0.25, emissive: 0x3a2600, emissiveIntensity: 0.6 });

        var board = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 3.4), navy);
        board.rotation.y = Math.PI / 4;
        cap.add(board);

        var base = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.3, 1.0, 40), navy2);
        base.position.y = -0.58;
        cap.add(base);

        var btn = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 20), gold);
        btn.position.y = 0.14;
        cap.add(btn);

        // tassel (board ke local space mein)
        var cordLen = Math.sqrt(1.7 * 1.7 * 2);
        var cord = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, cordLen, 8), gold);
        cord.position.set(0.85, 0.1, 0.85);
        cord.rotation.set(0, -Math.PI / 4, Math.PI / 2);
        board.add(cord);

        var tasselGroup = new THREE.Group();
        tasselGroup.position.set(1.7, 0.1, 1.7);
        var tCord = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8), gold);
        tCord.position.y = -0.45;
        var tBulb = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.17, 0.42, 14), gold);
        tBulb.position.y = -1.05;
        tasselGroup.add(tCord, tBulb);
        board.add(tasselGroup);

        cap.rotation.x = 0.28;
        rig.add(cap);

        /* ---- orbiting books ---- */
        var books = [];
        var coverColors = [0x1261a8, 0xf5b82e, 0x2d8de0, 0xffffff, 0x0b4d88];
        var pageMat = new THREE.MeshStandardMaterial({ color: 0xf6f0e0, roughness: 0.8 });

        for (var i = 0; i < 5; i++) {
            var b = new THREE.Group();
            var cover = new THREE.Mesh(
                new THREE.BoxGeometry(1.15, 0.2, 0.85),
                new THREE.MeshStandardMaterial({ color: coverColors[i], metalness: 0.2, roughness: 0.45 })
            );
            var pages = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.14, 0.8), pageMat);
            pages.position.x = 0.03;
            b.add(cover, pages);

            b.userData = {
                angle: (i / 5) * Math.PI * 2,
                radius: 3.4 + (i % 2) * 0.55,
                speed: 0.22 + i * 0.03,
                height: (i - 2) * 0.55,
                phase: i * 1.3
            };

            books.push(b);
            rig.add(b);
        }

        /* ---- glowing rings ---- */
        var ringMat = new THREE.MeshBasicMaterial({ color: 0x7cc0ff, transparent: true, opacity: 0.35 });
        var ring1 = new THREE.Mesh(new THREE.TorusGeometry(3.0, 0.012, 8, 140), ringMat);
        ring1.rotation.x = Math.PI / 2.3;
        var ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.9, 0.01, 8, 140), ringMat.clone());
        ring2.material.opacity = 0.2;
        ring2.rotation.set(Math.PI / 2.8, 0.5, 0);
        rig.add(ring1, ring2);

        /* ---- particles ---- */
        var count = mobile ? 140 : 380;
        var pos = new Float32Array(count * 3);

        for (var p = 0; p < count; p++) {
            pos[p * 3]     = (Math.random() - 0.5) * 26;
            pos[p * 3 + 1] = (Math.random() - 0.5) * 15;
            pos[p * 3 + 2] = (Math.random() - 0.5) * 12;
        }

        var pg = new THREE.BufferGeometry();
        pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));

        var particles = new THREE.Points(pg, new THREE.PointsMaterial({
            color: 0xbcdcff,
            size: 0.05,
            transparent: true,
            opacity: 0.8,
            depthWrite: false
        }));
        scene.add(particles);

        /* ---- layout ---- */
        var baseY = -0.1;

        function layout() {
            var w = hero.clientWidth;
            var h = hero.clientHeight;
            renderer.setSize(w, h, false);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();

            if (w > 900) {
                // text se door, right side par
                baseY = -0.1;
                rig.position.set(w > 1250 ? 4.6 : 4.2, baseY, 0);
                rig.scale.setScalar(w > 1250 ? 0.92 : 0.8);
            } else {
                // mobile: cap hero ke upar center mein, text uske neeche
                var vh = 2 * camera.position.z * Math.tan((camera.fov / 2) * Math.PI / 180);
                var vw = vh * camera.aspect;
                baseY = (h / 2 - 140) / h * vh + 0.4;
                rig.position.set(0, baseY, 0);
                rig.scale.setScalar(Math.min(0.8, vw * 0.9 / 9));
            }
        }

        layout();
        window.addEventListener("resize", layout);

        /* ---- pointer parallax ---- */
        var mx = 0, my = 0, tx = 0, ty = 0;

        window.addEventListener("pointermove", function (e) {
            tx = (e.clientX / window.innerWidth - 0.5) * 2;
            ty = (e.clientY / window.innerHeight - 0.5) * 2;
        }, { passive: true });

        /* ---- loop (sirf jab hero dikh raha ho) ---- */
        var clock = new THREE.Clock();
        var running = true;
        var visible = true;

        if ("IntersectionObserver" in window) {
            new IntersectionObserver(function (en) {
                visible = en[0].isIntersecting;
            }).observe(hero);
        }

        document.addEventListener("visibilitychange", function () {
            running = !document.hidden;
            if (running) clock.getDelta();
        });

        function loop() {
            requestAnimationFrame(loop);
            if (!running || !visible) return;

            var t = clock.getElapsedTime();

            mx += (tx - mx) * 0.05;
            my += (ty - my) * 0.05;

            var sy = Math.min(window.scrollY, 700);

            cap.rotation.y = t * 0.45 + mx * 0.5;
            cap.rotation.x = 0.28 + my * 0.15;
            cap.position.y = Math.sin(t * 1.1) * 0.22;
            tasselGroup.rotation.z = Math.sin(t * 2.2) * 0.12;
            tasselGroup.rotation.x = Math.cos(t * 1.9) * 0.08;

            rig.rotation.y = mx * 0.25;
            rig.rotation.x = my * 0.1;
            rig.position.y += ((baseY - sy * 0.004) - rig.position.y) * 0.08;

            books.forEach(function (b) {
                var d = b.userData;
                var a = d.angle + t * d.speed;
                b.position.set(
                    Math.cos(a) * d.radius,
                    d.height + Math.sin(t * 1.2 + d.phase) * 0.18,
                    Math.sin(a) * d.radius * 0.7
                );
                b.rotation.set(t * 0.4 + d.phase, t * 0.55 + d.phase, Math.sin(t + d.phase) * 0.3);
            });

            ring1.rotation.z = t * 0.12;
            ring2.rotation.z = -t * 0.09;

            particles.rotation.y = t * 0.02 + mx * 0.05;
            particles.rotation.x = my * 0.03;

            goldLight.position.x = -6 + Math.sin(t * 0.7) * 2;
            blueLight.position.y = -4 + Math.cos(t * 0.6) * 2;

            renderer.render(scene, camera);
        }

        loop();

        requestAnimationFrame(function () { wrap.classList.add("ready"); hero.classList.add("has-3d"); });
    }
})();


/* ============================================================
   OUDH-STYLE EXTRAS (home page): particles, marquee, ornaments,
   watermark, ring, WhatsApp + back-to-top buttons
============================================================ */

(function () {
    "use strict";

    /* >>> School ka WhatsApp number yahan likho (country code ke sath, + ke baghair).
           Misal: "923001234567". Khali chhoda to WhatsApp button nahi dikhega. */
    var TCMA_WHATSAPP = "923322100970";

    var reduce = window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function ready(fn) {
        if (document.readyState !== "loading") fn();
        else document.addEventListener("DOMContentLoaded", fn);
    }

    ready(function () {
        var hero = document.querySelector(".hero");
        if (!hero) return;

        document.body.classList.add("fx-home");

        try { ornaments(); } catch (e) {}
        try { heroExtras(hero); } catch (e) {}
        try { marquee(); } catch (e) {}
        try { buttons(); } catch (e) {}
        if (!reduce) { try { particles(); } catch (e) {} }
    });

    /* ---------- ornament har section heading ke upar ---------- */

    function ornaments() {
        var heads = document.querySelectorAll(".section-heading");
        for (var i = 0; i < heads.length; i++) {
            if (heads[i].querySelector(".fx-orn")) continue;
            var o = document.createElement("div");
            o.className = "fx-orn";
            o.setAttribute("aria-hidden", "true");
            o.textContent = "\u2726";
            heads[i].insertBefore(o, heads[i].firstChild);
        }
    }

    /* ---------- hero: outline watermark + ghoomti ring ---------- */

    function heroExtras(hero) {
        var wm = document.createElement("div");
        wm.className = "fx-watermark";
        wm.setAttribute("aria-hidden", "true");
        wm.textContent = "TCMA";
        hero.insertBefore(wm, hero.firstChild);

        var petals = "";
        for (var i = 0; i < 16; i++) {
            var a = i * (360 / 16);
            petals += '<ellipse cx="200" cy="52" rx="13" ry="30" ' +
                'transform="rotate(' + a + ' 200 200)"/>';
        }

        var ring = document.createElement("div");
        ring.className = "fx-ring";
        ring.setAttribute("aria-hidden", "true");
        ring.innerHTML =
            '<svg viewBox="0 0 400 400" fill="none" stroke="#f5b82e">' +
            '<g class="spin2"><circle cx="200" cy="200" r="196" stroke-opacity=".55" stroke-dasharray="1 7" stroke-linecap="round"/></g>' +
            '<g class="spin" stroke-opacity=".4" stroke-width="1.2">' + petals + '</g>' +
            '<circle cx="200" cy="200" r="150" stroke-opacity=".45"/>' +
            '</svg>';
        hero.insertBefore(ring, hero.firstChild);

        // ---- mobile design (desktop par CSS se hidden) ----
        var photo = document.createElement("img");
        photo.className = "fx-m-photo";
        var wide = window.innerWidth > 760;
        photo.src = wide ? "hero-desktop.webp" : "hero-student.webp";
        photo.onerror = function () {
            photo.onerror = null;
            photo.src = "hero-student.webp";
        };
        photo.alt = "";
        photo.setAttribute("aria-hidden", "true");
        photo.decoding = "async";
        hero.insertBefore(photo, hero.firstChild);

        if (wide && !hero.querySelector(".fx-d-book")) {
            var book = document.createElement("img");
            book.className = "fx-d-book";
            book.src = "hero-book.webp";
            book.alt = "";
            book.setAttribute("aria-hidden", "true");
            book.decoding = "async";
            book.onerror = function () { book.remove(); };
            hero.insertBefore(book, hero.firstChild);
        }

        var content = hero.querySelector(".hero-content");
        if (content && !content.querySelector(".fx-m-tiles")) {
            var tiles = document.createElement("div");
            tiles.className = "fx-m-tiles";
            tiles.innerHTML =
                '<div><i class="fa-solid fa-book-open"></i><span>Quality<br>Education</span></div>' +
                '<div><i class="fa-solid fa-users"></i><span>Expert<br>Faculty</span></div>' +
                '<div><i class="fa-solid fa-chart-line"></i><span>Better<br>Future</span></div>' +
                '<div><i class="fa-solid fa-trophy"></i><span>Academic<br>Excellence</span></div>';
            content.appendChild(tiles);

            var tag = document.createElement("div");
            tag.className = "fx-m-tag";
            tag.innerHTML = "<b></b><span>Learn <em>\u2022</em> Grow <em>\u2022</em> Excel</span><b></b>";
            content.appendChild(tag);
        }

        if (!hero.querySelector(".fx-m-swoosh")) {
            var sw = document.createElement("div");
            sw.className = "fx-m-swoosh";
            sw.setAttribute("aria-hidden", "true");
            hero.appendChild(sw);
        }
    }

    /* ---------- ghoomti classes wali strip ---------- */

    function marquee() {
        var stats = document.querySelector(".stats-section");
        if (!stats || document.querySelector(".fx-marquee")) return;

        var names = ["Play Group", "ECED I", "ECED II"];
        for (var n = 1; n <= 10; n++) names.push("Class " + n);

        function set() {
            var wrap = document.createElement("div");
            wrap.className = "fx-marquee-set";
            names.forEach(function (name, i) {
                var s = document.createElement("span");
                s.textContent = name;
                wrap.appendChild(s);
                var st = document.createElement("span");
                st.className = "st";
                st.textContent = i % 2 === 0 ? "\u2605" : "\u2726";
                wrap.appendChild(st);
            });
            return wrap;
        }

        var box = document.createElement("div");
        box.className = "fx-marquee";
        box.setAttribute("aria-hidden", "true");

        var track = document.createElement("div");
        track.className = "fx-marquee-track";
        track.appendChild(set());
        track.appendChild(set());
        box.appendChild(track);

        stats.insertAdjacentElement("afterend", box);
    }

    /* ---------- WhatsApp + back-to-top ---------- */

    function buttons() {
        var top = document.createElement("button");
        top.type = "button";
        top.className = "fx-fab fx-top";
        top.setAttribute("aria-label", "Back to top");
        top.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
        top.addEventListener("click", function () {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
        document.body.appendChild(top);

        window.addEventListener("scroll", function () {
            top.classList.toggle("show", window.scrollY > 600);
        }, { passive: true });

        var num = String(TCMA_WHATSAPP || "").replace(/\D/g, "");
        if (num) {
            var wa = document.createElement("a");
            wa.className = "fx-fab fx-wa";
            wa.href = "https://wa.me/" + num + "?text=" +
                encodeURIComponent(
                    "Hello The Citizen Model Academy,\n\n" +
                    "I would like to get information about admissions, classes and fee details.\n\n" +
                    "Please guide me. Thank you."
                );
            wa.target = "_blank";
            wa.rel = "noopener noreferrer";
            wa.setAttribute("aria-label", "Chat on WhatsApp");
            wa.innerHTML = '<i class="fa-brands fa-whatsapp"></i>';
            document.body.appendChild(wa);
        }
    }

    /* ---------- floating gold/blue particles + sparkles ---------- */

    function particles() {
        var c = document.createElement("canvas");
        c.className = "fx-particles";
        c.setAttribute("aria-hidden", "true");
        document.body.appendChild(c);

        var ctx = c.getContext("2d");
        if (!ctx) return;

        var w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
        var mobile = window.innerWidth < 800;
        var N = mobile ? 32 : 70;
        var list = [];

        function resize() {
            w = window.innerWidth;
            h = window.innerHeight;
            c.width = w * dpr;
            c.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        resize();
        window.addEventListener("resize", resize);

        for (var i = 0; i < N; i++) {
            list.push({
                x: Math.random() * w,
                y: Math.random() * h,
                r: 0.7 + Math.random() * 1.7,
                vx: (Math.random() - 0.5) * 0.12,
                vy: -(0.06 + Math.random() * 0.26),
                a: 0.25 + Math.random() * 0.5,
                t: Math.random() * 6.28,
                sp: 0.5 + Math.random() * 1.5,
                star: Math.random() < 0.14,
                blue: Math.random() < 0.3
            });
        }

        function star(x, y, s) {
            ctx.beginPath();
            ctx.moveTo(x, y - s);
            ctx.quadraticCurveTo(x, y, x + s, y);
            ctx.quadraticCurveTo(x, y, x, y + s);
            ctx.quadraticCurveTo(x, y, x - s, y);
            ctx.quadraticCurveTo(x, y, x, y - s);
            ctx.fill();
        }

        var running = true;
        document.addEventListener("visibilitychange", function () {
            running = !document.hidden;
        });

        var last = 0;

        function frame(now) {
            requestAnimationFrame(frame);
            if (!running) return;
            var dt = Math.min(40, now - last || 16);
            last = now;
            var k = dt / 16;

            ctx.clearRect(0, 0, w, h);

            for (var i = 0; i < list.length; i++) {
                var p = list[i];
                p.x += p.vx * k;
                p.y += p.vy * k;
                p.t += 0.02 * p.sp * k;

                if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
                if (p.x < -10) p.x = w + 10;
                if (p.x > w + 10) p.x = -10;

                var al = p.a * (0.55 + 0.45 * Math.sin(p.t));
                ctx.fillStyle = p.blue
                    ? "rgba(76,167,255," + al.toFixed(3) + ")"
                    : "rgba(245,184,46," + al.toFixed(3) + ")";

                if (p.star) {
                    star(p.x, p.y, p.r * 3.4);
                } else {
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.r, 0, 6.2832);
                    ctx.fill();
                }
            }
        }

        requestAnimationFrame(frame);
    }
})();


/* ============================================================
   APP MODE (mobile): tab bar, swipe gallery, install banner,
   offline cache (service worker)
============================================================ */

(function () {
    "use strict";

    function ready(fn) {
        if (document.readyState !== "loading") fn();
        else document.addEventListener("DOMContentLoaded", fn);
    }

    /* ---------- service worker (sab pages par) ---------- */

    if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
        window.addEventListener("load", function () {
            navigator.serviceWorker.register("sw.js").catch(function () {});
        });
    }

    var deferredInstall = null;

    window.addEventListener("beforeinstallprompt", function (e) {
        e.preventDefault();
        deferredInstall = e;
        showInstall();
    });

    window.addEventListener("appinstalled", function () {
        var b = document.querySelector(".fx-install");
        if (b) b.classList.remove("show");
    });

    function showInstall() {
        var box = document.querySelector(".fx-install");
        if (!box || !deferredInstall) return;
        try { if (sessionStorage.getItem("fxInstallHide")) return; } catch (e) {}
        box.classList.add("show");
    }

    ready(function () {
        if (!document.querySelector(".hero")) return;

        try { tabbar(); } catch (e) {}
        try { headerAdmin(); } catch (e) {}
        try { installBanner(); } catch (e) {}
        try { gallerySwipe(); } catch (e) {}
    });

    /* ---------- bottom tab bar ---------- */

    function tabbar() {
        if (document.querySelector(".fx-tabbar")) return;

        var tabs = [
            { id: "home",       href: "#home",                    icon: "fa-house",            label: "Home" },
            { id: "classes",    href: "#classes",                 icon: "fa-graduation-cap",   label: "Classes" },
            { id: "admissions", href: "./student.html#admission", icon: "fa-building-columns", label: "Admissions" },
            { id: "contact",    href: "#contact",                 icon: "fa-comment-dots",     label: "Contact" },
            { id: "profile",    href: "./student.html#studentProfile", icon: "fa-user",        label: "Profile" }
        ];

        var bar = document.createElement("nav");
        bar.className = "fx-tabbar";
        bar.setAttribute("aria-label", "App navigation");

        tabs.forEach(function (t) {
            var a = document.createElement("a");
            a.className = "fx-tab" + (t.cls ? " " + t.cls : "");
            a.href = t.href;
            a.setAttribute("data-tab", t.id);
            a.innerHTML = '<i class="fa-solid ' + t.icon + '"></i><span>' + t.label + "</span>";
            bar.appendChild(a);
        });

        document.body.appendChild(bar);

        var map = {
            home: "home", about: "home", academics: "home",
            classes: "classes", campuses: "", gallery: "", contact: "contact"
        };

        function setOn(id) {
            var all = bar.querySelectorAll(".fx-tab");
            for (var i = 0; i < all.length; i++) {
                all[i].classList.toggle("on", all[i].getAttribute("data-tab") === id);
            }
        }

        setOn("home");

        if (!("IntersectionObserver" in window)) return;

        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) setOn(map[en.target.id] || "");
            });
        }, { rootMargin: "-45% 0px -50% 0px" });

        Object.keys(map).forEach(function (id) {
            var s = document.getElementById(id);
            if (s) io.observe(s);
        });

    }

    /* ---------- header mein chhota admin icon (mobile) ---------- */

    function headerAdmin() {
        var cont = document.querySelector(".nav-container");
        if (!cont || cont.querySelector(".fx-head-admin")) return;

        var a = document.createElement("a");
        a.className = "fx-head-admin";
        a.href = "./admin.html";
        a.setAttribute("aria-label", "Admin");
        a.innerHTML = '<i class="fa-solid fa-lock"></i>';
        cont.appendChild(a);
    }

    /* ---------- "App install karo" banner ---------- */

    function installBanner() {
        var box = document.createElement("div");
        box.className = "fx-install";
        box.innerHTML =
            "<span>Install the TCMA app for a faster, app-like experience</span>" +
            '<button type="button" class="go">Install</button>' +
            '<button type="button" class="x" aria-label="Close">&times;</button>';
        document.body.appendChild(box);

        box.querySelector(".go").addEventListener("click", function () {
            if (!deferredInstall) return;
            deferredInstall.prompt();
            deferredInstall.userChoice.finally(function () {
                deferredInstall = null;
                box.classList.remove("show");
            });
        });

        box.querySelector(".x").addEventListener("click", function () {
            box.classList.remove("show");
            try { sessionStorage.setItem("fxInstallHide", "1"); } catch (e) {}
        });

        showInstall();
    }

    /* ---------- gallery: left/right swipe ---------- */

    function gallerySwipe() {
        var area = document.querySelector(".gallery-main-image");
        if (!area || typeof nextGalleryImage !== "function") return;

        var x0 = null, y0 = null;

        area.addEventListener("touchstart", function (e) {
            x0 = e.touches[0].clientX;
            y0 = e.touches[0].clientY;
        }, { passive: true });

        area.addEventListener("touchend", function (e) {
            if (x0 === null) return;
            var dx = e.changedTouches[0].clientX - x0;
            var dy = e.changedTouches[0].clientY - y0;
            x0 = null;

            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
                if (dx < 0) nextGalleryImage();
                else previousGalleryImage();
            }
        }, { passive: true });
    }
})();


/* ============================================================
   PORTAL + ADMIN APP MODE (mobile)
   bottom tab bar, app bar ka home button
============================================================ */

(function () {
    "use strict";

    var isPortal = document.body.classList.contains("portal-page");
    var isAdmin = document.body.classList.contains("admin-page");
    if (!isPortal && !isAdmin) return;

    function ready(fn) {
        if (document.readyState !== "loading") fn();
        else document.addEventListener("DOMContentLoaded", fn);
    }

    function makeBar(tabs) {
        var bar = document.createElement("nav");
        bar.className = "app-tabbar";
        bar.setAttribute("aria-label", "App navigation");
        tabs.forEach(function (t) {
            var b = document.createElement(t.href ? "a" : "button");
            if (t.href) b.href = t.href; else b.type = "button";
            b.className = "app-tab";
            b.setAttribute("data-tab", t.id);
            b.innerHTML = '<i class="fa-solid ' + t.icon + '"></i><span>' + t.label + "</span>";
            if (t.run) b.addEventListener("click", function (e) { e.preventDefault(); t.run(); });
            bar.appendChild(b);
        });
        document.body.appendChild(bar);
        return bar;
    }

    function setOn(bar, id) {
        var all = bar.querySelectorAll(".app-tab");
        for (var i = 0; i < all.length; i++) {
            all[i].classList.toggle("on", all[i].getAttribute("data-tab") === id);
        }
    }

    function scrollToEl(el) {
        if (!el) return;
        var y = el.getBoundingClientRect().top + window.pageYOffset - 74;
        window.scrollTo({ top: y < 0 ? 0 : y, behavior: "smooth" });
    }

    /* ---------------- student portal ---------------- */

    function portal() {
        var cont = document.querySelector(".nav-container");
        if (cont && !cont.querySelector(".app-head-btn")) {
            var h = document.createElement("a");
            h.className = "app-head-btn";
            h.href = "index.html";
            h.setAttribute("aria-label", "Home");
            h.innerHTML = '<i class="fa-solid fa-house"></i>';
            cont.appendChild(h);
        }

        function openSvc(id) {
            var link = document.querySelector('.tcma-service-nav[data-service-target="' + id + '"]') ||
                       document.querySelector('[data-service-target="' + id + '"]');
            if (link) link.click();
        }

        function services() {
            var secs = document.querySelectorAll(".tcma-service-section");
            for (var i = 0; i < secs.length; i++) secs[i].classList.remove("tcma-section-open");
            var dash = document.querySelector(".tcma-portal-dashboard");
            var gate = document.getElementById("studentVerificationGate");
            if (dash && !dash.classList.contains("tcma-portal-hidden")) scrollToEl(dash);
            else scrollToEl(gate);
            setOn(bar, "services");
        }

        var bar = makeBar([
            { id: "home",     href: "index.html", icon: "fa-house",       label: "Home" },
            { id: "services", icon: "fa-table-cells-large", label: "Services", run: services },
            { id: "profile",  icon: "fa-user",         label: "Profile",  run: function () { openSvc("studentProfile"); } },
            { id: "diary",    icon: "fa-book-open",    label: "Diary",    run: function () { openSvc("diary"); } },
            { id: "notices",  icon: "fa-bell",         label: "Notices",  run: function () { openSvc("notices"); } }
        ]);

        var map = { studentProfile: "profile", diary: "diary", notices: "notices" };

        function sync() {
            var open = document.querySelector(".tcma-service-section.tcma-section-open");
            setOn(bar, open ? (map[open.id] || "services") : "services");
        }

        sync();
        var secs = document.querySelectorAll(".tcma-service-section");
        if ("MutationObserver" in window) {
            var mo = new MutationObserver(sync);
            for (var i = 0; i < secs.length; i++) {
                mo.observe(secs[i], { attributes: true, attributeFilter: ["class"] });
            }
        }

        /* student.html#diary jaise link seedha kholo */
        var hash = (location.hash || "").replace("#", "");
        if (hash && document.querySelector('[data-service-target="' + hash + '"]')) {
            setTimeout(function () { openSvc(hash); }, 450);
        }
    }

    /* ---------------- admin ---------------- */

    function admin() {
        var sections = document.querySelectorAll(".admin-section");
        var ids = [
            ["Update Categories", "adm-classes"],
            ["Search Diary", "adm-diary"],
            ["Saved Class Updates", "adm-updates"],
            ["Search Students", "adm-students"]
        ];
        for (var i = 0; i < sections.length; i++) {
            var h = sections[i].querySelector("h2");
            var t = h ? h.textContent : "";
            for (var j = 0; j < ids.length; j++) {
                if (t.indexOf(ids[j][0]) !== -1) sections[i].id = ids[j][1];
            }
        }
        var title = document.querySelector(".admin-title");
        if (title) title.id = "adm-top";

        function go(id) { return function () { scrollToEl(document.getElementById(id)); }; }

        var bar = makeBar([
            { id: "adm-top",      icon: "fa-gauge-high",      label: "Home",     run: function () { window.scrollTo({ top: 0, behavior: "smooth" }); } },
            { id: "adm-classes",  icon: "fa-graduation-cap",  label: "Classes",  run: go("adm-classes") },
            { id: "adm-diary",    icon: "fa-book-open",       label: "Diary",    run: go("adm-diary") },
            { id: "adm-updates",  icon: "fa-bullhorn",        label: "Updates",  run: go("adm-updates") },
            { id: "adm-students", icon: "fa-users",           label: "Students", run: go("adm-students") }
        ]);

        setOn(bar, "adm-top");

        if ("IntersectionObserver" in window) {
            var io = new IntersectionObserver(function (entries) {
                entries.forEach(function (en) {
                    if (en.isIntersecting) setOn(bar, en.target.id);
                });
            }, { rootMargin: "-40% 0px -55% 0px" });
            ["adm-top", "adm-classes", "adm-diary", "adm-updates", "adm-students"].forEach(function (id) {
                var el = document.getElementById(id);
                if (el) io.observe(el);
            });
        }
    }

    ready(function () {
        try { if (isPortal) portal(); else admin(); } catch (e) {}
    });
})();


/* ============================================================
   MOBILE HERO = design image (mockup jaisa) + asli clickable buttons
============================================================ */

(function () {
    "use strict";

    function init() {
        var hero = document.querySelector(".hero");
        if (!hero || document.querySelector(".fx-m-art")) return;
        if (window.innerWidth > 760) return;

        var art = document.createElement("div");
        art.className = "fx-m-art";
        art.innerHTML =
            '<img src="hero-mobile.webp" alt="The Citizen Model Academy - Concept-based learning, professional faculty and quality education for a brighter future" decoding="async">' +
            '<a class="fx-hit fx-hit-1" href="./student.html" aria-label="Student Portal"></a>' +
            '<a class="fx-hit fx-hit-2" href="#classes" aria-label="Explore Classes"></a>';
        hero.appendChild(art);

        /* image na mile to purana CSS wala hero dikhta rahe */
        var im = art.querySelector("img");
        function ok() { document.body.classList.add("fx-art-ok"); }
        function bad() { art.remove(); }
        if (im.complete && im.naturalWidth > 0) ok();
        else {
            im.addEventListener("load", ok);
            im.addEventListener("error", bad);
        }
    }

    if (document.readyState !== "loading") init();
    else document.addEventListener("DOMContentLoaded", init);
})();


/* ============================================================
   OFFLINE SCREEN + BANNER (English)
   Net na ho to app khulte hi "No Internet" screen dikhti hai,
   "Continue" par saved content khulta hai aur banner rehta hai.
============================================================ */

(function () {
    "use strict";

    var bar = null;
    var screen = null;
    var timer = null;
    var offline = false;

    /* asli internet check: ?ping wali request service worker cache se nahi deta */
    function probe(done) {
        var ctrl = ("AbortController" in window) ? new AbortController() : null;
        var t = setTimeout(function () { if (ctrl) ctrl.abort(); }, 4500);
        fetch("manifest.webmanifest?ping=" + Date.now(), {
            cache: "no-store",
            signal: ctrl ? ctrl.signal : undefined
        }).then(function (r) {
            clearTimeout(t);
            done(!!(r && r.ok));
        }).catch(function () {
            clearTimeout(t);
            done(false);
        });
    }

    function makeBar() {
        if (bar) return bar;
        bar = document.createElement("div");
        bar.className = "fx-offline";
        bar.setAttribute("role", "status");
        bar.setAttribute("aria-live", "polite");
        bar.innerHTML = '<i class="fa-solid fa-wifi"></i><span></span>';
        document.body.appendChild(bar);
        return bar;
    }

    function showBar(text, online) {
        var b = makeBar();
        b.querySelector("span").textContent = text;
        b.classList.toggle("online", !!online);
        b.querySelector("i").className = online ? "fa-solid fa-circle-check" : "fa-solid fa-wifi";
        requestAnimationFrame(function () { b.classList.add("show"); });
        clearTimeout(timer);
    }

    function hideScreen() {
        if (screen) screen.classList.remove("show");
        document.documentElement.classList.remove("fx-noscroll");
    }

    function showScreen() {
        if (!screen) {
            screen = document.createElement("div");
            screen.className = "fx-offscreen";
            screen.setAttribute("role", "alertdialog");
            screen.setAttribute("aria-label", "No internet connection");
            screen.innerHTML =
                '<div class="fx-offcard">' +
                '<img src="logo.png" alt="The Citizen Model Academy logo">' +
                '<div class="fx-officon"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 8.8a15 15 0 0 1 20 0"/><path d="M5 12.5a10 10 0 0 1 14 0"/><path d="M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1" fill="currentColor"/><path d="M3 3l18 18"/></svg></div>' +
                "<span>YOU ARE OFFLINE</span>" +
                "<h2>No Internet Connection</h2>" +
                "<p>We could not reach the internet. Please check your Wi-Fi or mobile data and try again. " +
                "You can also continue with the saved content.</p>" +
                '<button type="button" class="fx-off-retry">Try Again</button>' +
                '<button type="button" class="fx-off-continue">Continue with Saved Content</button>' +
                '<small class="fx-off-msg"></small>' +
                "</div>";
            document.body.appendChild(screen);

            screen.querySelector(".fx-off-continue").addEventListener("click", function () {
                try { sessionStorage.setItem("tcmaOfflineSeen", "1"); } catch (e) {}
                hideScreen();
                showBar("No internet connection. You are viewing saved content.", false);
            });

            screen.querySelector(".fx-off-retry").addEventListener("click", function () {
                var msg = screen.querySelector(".fx-off-msg");
                msg.textContent = "Checking connection\u2026";
                probe(function (ok) {
                    if (ok) location.reload();
                    else msg.textContent = "Still offline. Please check your Wi-Fi or mobile data.";
                });
            });
        }
        screen.querySelector(".fx-off-msg").textContent = "";
        document.documentElement.classList.add("fx-noscroll");
        requestAnimationFrame(function () { screen.classList.add("show"); });
    }

    function seen() {
        try { return sessionStorage.getItem("tcmaOfflineSeen") === "1"; } catch (e) { return false; }
    }

    function goOffline(first) {
        offline = true;
        if (first && !seen()) showScreen();
        else showBar("No internet connection. You are viewing saved content.", false);
    }

    function goOnline() {
        var was = offline;
        offline = false;
        hideScreen();
        try { sessionStorage.removeItem("tcmaOfflineSeen"); } catch (e) {}
        if (!was) return;
        showBar("Back online", true);
        timer = setTimeout(function () {
            if (bar) bar.classList.remove("show");
        }, 2600);
    }

    function check(first) {
        probe(function (ok) {
            if (ok) { if (offline) goOnline(); }
            else if (!offline) goOffline(first);
        });
    }

    function init() {
        window.addEventListener("offline", function () { check(false); });
        window.addEventListener("online", function () { check(false); });
        document.addEventListener("visibilitychange", function () {
            if (!document.hidden) check(false);
        });
        check(true);
    }

    if (document.readyState !== "loading") init();
    else document.addEventListener("DOMContentLoaded", init);
})();
