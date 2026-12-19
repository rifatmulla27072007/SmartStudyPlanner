
document.addEventListener("DOMContentLoaded", () => {

    // ================= NAVIGATION =================

    const navLinks = document.querySelectorAll(".sidebar a");

    function openPage(id, link) {
        document.querySelectorAll("main section.page").forEach(page => {
            page.style.display = "none";
        });

        const page = document.getElementById(id);
        if (!page) return;

        page.style.display = "block";

        navLinks.forEach(a => a.classList.remove("active"));
        if (link) link.classList.add("active");

        document.getElementById("currentPage").textContent =
            link?.textContent.trim() || id;

        document.getElementById("pageHeading").textContent =
            page.querySelector("h2")?.textContent || id;
    }

    navLinks.forEach(link => {
        link.addEventListener("click", event => {
            event.preventDefault();
            openPage(link.getAttribute("href").substring(1), link);
        });
    });

    document.querySelectorAll("[data-page]").forEach(button => {
        button.addEventListener("click", () => {
            const id = button.dataset.page;
            const link = [...navLinks].find(
                item => item.getAttribute("href") === "#" + id
            );
            openPage(id, link);
        });
    });

    // ================= DARK MODE =================

    document.getElementById("themeToggle")?.addEventListener("click", () => {
        document.body.classList.toggle("dark-mode");
    });

    // ================= SUBJECTS =================

    let subjects = JSON.parse(
        localStorage.getItem("studyFlowSubjects")
    ) || [];

    const subjectForm = document.getElementById("subjectForm");
    const subjectList = document.getElementById("subjectList");
    const taskSubject = document.getElementById("taskSubject");

    function saveSubjects() {
        localStorage.setItem("studyFlowSubjects", JSON.stringify(subjects));
    }

    function updateSubjectOptions() {
        if (!taskSubject) return;

        taskSubject.innerHTML = '<option value="">Select subject</option>';

        subjects.forEach(subject => {
            const option = document.createElement("option");
            option.value = subject.name;
            option.textContent = subject.name;
            taskSubject.appendChild(option);
        });
    }

    function renderSubjects() {
        if (!subjectList) return;

        subjectList.innerHTML = "";

        if (!subjects.length) {
            subjectList.textContent = "No subjects added yet.";
        }

        subjects.forEach(subject => {
            const card = document.createElement("div");
            card.className = "content-card";

            card.innerHTML = `
                <h3>${escapeHTML(subject.name)}</h3>
                <p>Subject Code: ${escapeHTML(subject.code || "Not provided")}</p>
                <p>Weekly Hours: ${subject.hours}</p>
                <button class="secondary-button">Delete Subject</button>
            `;

            card.querySelector("button").addEventListener("click", () => {
                if (!confirm("Delete this subject?")) return;

                subjects = subjects.filter(s => s.id !== subject.id);
                saveSubjects();
                renderSubjects();
                updateSubjectOptions();
                updateDashboard();
            });

            subjectList.appendChild(card);
        });
    }

    subjectForm?.addEventListener("submit", event => {
        event.preventDefault();

        const name = document.getElementById("subjectName").value.trim();
        const code = document.getElementById("subjectCode").value.trim();
        const hours = Number(document.getElementById("subjectHours").value);

        if (!name || hours < 1) {
            alert("Enter valid subject details.");
            return;
        }

        if (subjects.some(s => s.name.toLowerCase() === name.toLowerCase())) {
            alert("Subject already exists.");
            return;
        }

        subjects.push({
            id: Date.now(),
            name,
            code,
            hours
        });

        saveSubjects();
        subjectForm.reset();
        renderSubjects();
        updateSubjectOptions();
        updateDashboard();
    });

    // ================= TASKS =================

    let tasks = JSON.parse(
        localStorage.getItem("studyFlowTasks")
    ) || [];

    const taskForm = document.getElementById("taskForm");
    const taskList = document.getElementById("taskList");
    const taskFilter = document.getElementById("taskFilter");

    function saveTasks() {
        localStorage.setItem("studyFlowTasks", JSON.stringify(tasks));
    }

    function renderTasks() {
        if (!taskList) return;

        taskList.innerHTML = "";

        let filtered = tasks;

        if (taskFilter?.value === "pending") {
            filtered = tasks.filter(t => !t.completed);
        }

        if (taskFilter?.value === "completed") {
            filtered = tasks.filter(t => t.completed);
        }

        if (!filtered.length) {
            taskList.textContent = "No tasks found.";
        }

        filtered.forEach(task => {
            const card = document.createElement("div");
            card.className = "content-card";

            const title = document.createElement("h3");
            title.textContent = task.name;

            const details = document.createElement("p");
            details.textContent =
                `Subject: ${task.subject} | Deadline: ${task.deadline} | Priority: ${task.priority} | Hours: ${task.hours}`;

            const complete = document.createElement("button");
            complete.className = "secondary-button";
            complete.textContent =
                task.completed ? "Mark Pending" : "Mark Completed";

            complete.addEventListener("click", () => {
                task.completed = !task.completed;
                saveTasks();
                renderTasks();
                updateDashboard();
            });

            const del = document.createElement("button");
            del.className = "secondary-button";
            del.style.marginLeft = "8px";
            del.textContent = "Delete";

            del.addEventListener("click", () => {
                if (!confirm("Delete this task?")) return;

                tasks = tasks.filter(t => t.id !== task.id);
                saveTasks();
                renderTasks();
                updateDashboard();
            });

            card.append(title, details, complete, del);
            taskList.appendChild(card);
        });

        updateDashboard();
    }

    taskForm?.addEventListener("submit", event => {
        event.preventDefault();

        const name = document.getElementById("taskName").value.trim();
        const subject = document.getElementById("taskSubject").value;
        const deadline = document.getElementById("taskDeadline").value;
        const priority = document.getElementById("taskPriority").value;
        const hours = Number(document.getElementById("taskHours").value);

        if (!name || !subject || !deadline || hours < 1) {
            alert("Enter all task details.");
            return;
        }

        tasks.push({
            id: Date.now(),
            name,
            subject,
            deadline,
            priority,
            hours,
            completed: false
        });

        saveTasks();
        taskForm.reset();
        renderTasks();
    });

    taskFilter?.addEventListener("change", renderTasks);

    // ================= DASHBOARD =================

    let weeklyChart = null;
    let taskChart = null;

    function updateDashboard() {
        const completed = tasks.filter(t => t.completed).length;
        const pending = tasks.length - completed;
        const percentage = tasks.length
            ? Math.round(completed / tasks.length * 100)
            : 0;

        const setText = (id, value) => {
            const element = document.getElementById(id);
            if (element) element.textContent = value;
        };

        setText("totalSubjects", subjects.length);
        setText("totalTasks", tasks.length);
        setText(
            "studyHours",
            tasks.reduce((sum, t) => sum + Number(t.hours || 0), 0) + "h"
        );
        setText("completionRate", percentage + "%");
        setText("progressCompleted", completed);
        setText("progressPending", pending);
        setText("progressPercentage", percentage + "%");

        const bar = document.getElementById("progressBar");
        if (bar) bar.style.width = percentage + "%";

        setText(
            "progressMessage",
            tasks.length === 0
                ? "Add tasks to track your progress."
                : percentage === 100
                    ? "All tasks completed!"
                    : "Keep working on your pending tasks."
        );

        const dashboardTasks = document.getElementById("dashboardTasks");

        if (dashboardTasks) {
            dashboardTasks.innerHTML = "";

            const pendingTasks = tasks.filter(t => !t.completed).slice(0, 5);

            if (!pendingTasks.length) {
                dashboardTasks.textContent = "No pending tasks.";
            }

            pendingTasks.forEach(task => {
                const item = document.createElement("p");
                item.textContent = `${task.name} - ${task.deadline}`;
                dashboardTasks.appendChild(item);
            });
        }

        updateCharts();
    }

    function updateCharts() {
        if (typeof Chart === "undefined") return;

        const weekly = document.getElementById("weeklyChart");
        const task = document.getElementById("taskChart");

        if (weekly) {
            weeklyChart?.destroy();

            weeklyChart = new Chart(weekly, {
                type: "bar",
                data: {
                    labels: [
                        "Monday", "Tuesday", "Wednesday",
                        "Thursday", "Friday", "Saturday", "Sunday"
                    ],
                    datasets: [{
                        label: "Study Hours",
                        data: [2, 3, 1, 4, 2, 3, 1]
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false
                }
            });
        }

        if (task) {
            taskChart?.destroy();

            taskChart = new Chart(task, {
                type: "doughnut",
                data: {
                    labels: ["Completed", "Pending"],
                    datasets: [{
                        data: [
                            tasks.filter(t => t.completed).length,
                            tasks.filter(t => !t.completed).length
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false
                }
            });
        }
    }

    // ================= STUDY PLANNER =================

    let generatedTimetable = [];

    const plannerForm = document.getElementById("plannerForm");
    const timetableResult = document.getElementById("timetableResult");

    function timeToMinutes(time) {
        const [hours, minutes] = time.split(":").map(Number);
        return hours * 60 + minutes;
    }

    function minutesToTime(value) {
        const hours = Math.floor(value / 60) % 24;
        const minutes = value % 60;

        return String(hours).padStart(2, "0") +
            ":" + String(minutes).padStart(2, "0");
    }

    function generateTimetable() {
        const availableHours =
            Number(document.getElementById("availableHours").value);

        const startTime =
            document.getElementById("startTime").value;

        const breakDuration =
            Number(document.getElementById("breakDuration").value);

        const days = [
            ...document.querySelectorAll(".days-selector input:checked")
        ].map(input => input.value);

        if (!availableHours || !days.length) {
            alert("Enter available hours and select study days.");
            return;
        }

        const pendingTasks = tasks
            .filter(t => !t.completed)
            .sort((a, b) => {
                const rank = { High: 1, Medium: 2, Low: 3 };
                return (rank[a.priority] || 4) - (rank[b.priority] || 4);
            });

        if (!pendingTasks.length) {
            alert("Add pending tasks first.");
            return;
        }

        generatedTimetable = [];

        let taskIndex = 0;
        let remaining = Number(pendingTasks[0].hours);

        days.forEach(day => {
            let used = 0;
            let current = timeToMinutes(startTime);
            let breakAdded = false;

            while (taskIndex < pendingTasks.length && used < availableHours) {
                const task = pendingTasks[taskIndex];
                const duration = Math.min(remaining, availableHours - used);

                if (duration <= 0) break;

                generatedTimetable.push({
                    day,
                    task: task.name,
                    subject: task.subject,
                    start: minutesToTime(current),
                    end: minutesToTime(current + duration * 60),
                    hours: duration
                });

                current += duration * 60;
                used += duration;
                remaining -= duration;

                if (remaining <= 0) {
                    taskIndex++;

                    if (taskIndex < pendingTasks.length) {
                        remaining = Number(pendingTasks[taskIndex].hours);
                    }
                }

                if (
                    !breakAdded &&
                    taskIndex < pendingTasks.length &&
                    used < availableHours
                ) {
                    current += breakDuration;
                    breakAdded = true;
                }
            }
        });

        renderTimetable();
    }

    function renderTimetable() {
        if (!timetableResult) return;

        timetableResult.innerHTML = "";

        if (!generatedTimetable.length) {
            timetableResult.textContent = "No timetable generated.";
            return;
        }

        const table = document.createElement("table");
        table.style.width = "100%";

        table.innerHTML = `
            <thead>
                <tr>
                    <th>Day</th>
                    <th>Task</th>
                    <th>Subject</th>
                    <th>Start</th>
                    <th>End</th>
                    <th>Hours</th>
                </tr>
            </thead>
            <tbody></tbody>
        `;

        const tbody = table.querySelector("tbody");

        generatedTimetable.forEach(item => {
            const row = document.createElement("tr");

            Object.values(item).forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            tbody.appendChild(row);
        });

        timetableResult.appendChild(table);
    }

    plannerForm?.addEventListener("submit", event => {
        event.preventDefault();
        generateTimetable();
    });

    // ================= DOWNLOAD TIMETABLE =================

    document.getElementById("downloadTimetable")?.addEventListener("click", () => {
        if (!generatedTimetable.length) {
            alert("Generate timetable first.");
            return;
        }

        let csv = "Day,Task,Subject,Start,End,Hours\n";

        generatedTimetable.forEach(item => {
            csv += Object.values(item)
                .map(value => `"${String(value).replace(/"/g, '""')}"`)
                .join(",") + "\n";
        });

        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "StudyFlow_Timetable.csv";
        link.click();

        URL.revokeObjectURL(url);
    });

    // ================= ALGORITHM EXECUTION =================

    const algorithmSection = document.getElementById("algorithms");
    const algorithmGrid = algorithmSection?.querySelector(".algorithm-grid");
    const algorithmHeading = algorithmSection?.querySelector(".section-title");
    const algorithmDescription =
        document.getElementById("algorithmDescription");
    const algorithmResult =
        document.getElementById("algorithmResult");

    const panel = document.createElement("div");
    panel.id = "algorithmControls";
    panel.className = "content-card";
    panel.style.display = "none";

    panel.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
            <h3 id="detailTitle">Algorithm Execution</h3>
            <button type="button" id="backToAlgorithms" class="secondary-button">
                ← Back
            </button>
        </div>

        <div id="algorithmInputs"></div>

        <button type="button" id="runAlgorithm" class="primary-button">
            Run Algorithm
        </button>

        <div id="singleAlgorithmResult" class="content-card">
            Enter values and run the algorithm.
        </div>
    `;

    algorithmSection?.appendChild(panel);

    const inputs = panel.querySelector("#algorithmInputs");
    const runButton = panel.querySelector("#runAlgorithm");
    const result = panel.querySelector("#singleAlgorithmResult");
    const detailTitle = panel.querySelector("#detailTitle");

    function renderAlgorithmInputs(type) {
        if (type === "merge") {
            inputs.innerHTML = `
                <label>Enter numbers (comma separated)</label>
                <input id="mergeValues" value="40,10,30,20,50">
            `;
        }

        if (type === "greedy") {
            inputs.innerHTML = `
                <label>Task durations (minutes)</label>
                <input id="greedyValues" value="60,30,45,20,40">

                <label>Available time (minutes)</label>
                <input id="greedyLimit" type="number" value="100">
            `;
        }

        if (type === "dp") {
            inputs.innerHTML = `
                <label>Task times</label>
                <input id="dpTimes" value="2,3,4,5">

                <label>Task values</label>
                <input id="dpValues" value="3,4,5,6">

                <label>Time capacity</label>
                <input id="dpCapacity" type="number" value="5">
            `;
        }

        if (type === "backtracking") {
            inputs.innerHTML = `
                <label>Task durations (minutes)</label>
                <input id="backtrackingValues" value="30,40,50">

                <label>Available time (minutes)</label>
                <input id="backtrackingLimit" type="number" value="70">
            `;
        }
    }

    function showAlgorithmResult(title, data) {
        result.innerHTML = "";

        const heading = document.createElement("h3");
        heading.textContent = title;

        const output = document.createElement("pre");
        output.textContent = data;

        result.append(heading, output);
    }

    async function runAlgorithm(url, title) {
        result.textContent = "Running algorithm...";

        try {
            const response = await fetch(url);

            if (!response.ok) {
                throw new Error("Server error: " + response.status);
            }

            const data = await response.text();
            showAlgorithmResult(title, data);

        } catch (error) {
            showAlgorithmResult(
                "Connection Error",
                "Could not connect to C++ server.\n" +
                "Make sure StudyFlowServer.exe is running.\n" +
                error.message
            );
        }
    }

    let selectedAlgorithm = "";

    document.querySelectorAll("[data-algorithm]").forEach(button => {
        button.addEventListener("click", event => {
            event.preventDefault();

            selectedAlgorithm = button.dataset.algorithm;

            const card = button.closest(".algorithm-card");
            const title = card.querySelector("h3").textContent;
            const description = card.querySelector("p").textContent;

            algorithmGrid.style.display = "none";
            algorithmHeading.style.display = "none";
            algorithmDescription.style.display = "none";
            algorithmResult.style.display = "none";

            panel.style.display = "block";

            detailTitle.textContent = title;
            renderAlgorithmInputs(selectedAlgorithm);

            result.textContent =
                description + "\n\nEnter the values and click Run Algorithm.";

            panel.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });
    });

    panel.querySelector("#backToAlgorithms").addEventListener("click", () => {
        panel.style.display = "none";
        algorithmGrid.style.display = "grid";
        algorithmHeading.style.display = "flex";
        algorithmDescription.style.display = "block";
        algorithmResult.style.display = "block";
    });

    runButton.addEventListener("click", () => {

        if (selectedAlgorithm === "merge") {
            const values = document.getElementById("mergeValues").value;

            runAlgorithm(
                "/api/merge-sort?values=" + encodeURIComponent(values),
                "Merge Sort Result"
            );
        }

        else if (selectedAlgorithm === "greedy") {
            const values = document.getElementById("greedyValues").value;
            const limit = document.getElementById("greedyLimit").value;

            runAlgorithm(
                "/api/greedy?durations=" +
                encodeURIComponent(values) +
                "&limit=" + encodeURIComponent(limit),
                "Greedy Algorithm Result"
            );
        }

        else if (selectedAlgorithm === "dp") {
            const times = document.getElementById("dpTimes").value;
            const values = document.getElementById("dpValues").value;
            const capacity = document.getElementById("dpCapacity").value;

            runAlgorithm(
                "/api/knapsack?times=" +
                encodeURIComponent(times) +
                "&values=" + encodeURIComponent(values) +
                "&capacity=" + encodeURIComponent(capacity),
                "Dynamic Programming Result"
            );
        }

        else if (selectedAlgorithm === "backtracking") {
            const values =
                document.getElementById("backtrackingValues").value;

            const limit =
                document.getElementById("backtrackingLimit").value;

            runAlgorithm(
                "/api/backtracking?durations=" +
                encodeURIComponent(values) +
                "&limit=" + encodeURIComponent(limit),
                "Backtracking Result"
            );
        }
    });

    // ================= PERFORMANCE CHART =================

    const performanceCanvas = document.getElementById("performanceChart");

    if (performanceCanvas && typeof Chart !== "undefined") {
        new Chart(performanceCanvas, {
            type: "bar",
            data: {
                labels: [
                    "Merge Sort",
                    "Greedy",
                    "Dynamic Programming",
                    "Backtracking",
                    "Heap / Priority Queue"
                ],
                datasets: [{
                    label: "Illustrative growth value",
                    data: [33, 33, 100, 1024, 33]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }

    // ================= PROFILE =================

    const profileFields = [
        "studentName",
        "collegeName",
        "studentBranch",
        "studentSemester"
    ];

    function loadProfile() {
        const saved = JSON.parse(
            localStorage.getItem("studyFlowProfile")
        ) || {};

        profileFields.forEach(id => {
            const field = document.getElementById(id);
            if (field && saved[id] !== undefined) {
                field.value = saved[id];
            }
        });
    }

    document.getElementById("profileForm")?.addEventListener("submit", event => {
        event.preventDefault();

        const profile = {};

        profileFields.forEach(id => {
            profile[id] =
                document.getElementById(id)?.value.trim() || "";
        });

        localStorage.setItem(
            "studyFlowProfile",
            JSON.stringify(profile)
        );

        alert("Profile saved successfully!");
    });

    // ================= INITIALIZE =================

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    updateSubjectOptions();
    renderSubjects();
    renderTasks();
    updateDashboard();
    loadProfile();

    const todayDate = document.getElementById("todayDate");

    if (todayDate) {
        todayDate.textContent = new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

    const firstPage = document.querySelector(
        '.sidebar a[href="#dashboard"]'
    );

    if (firstPage) {
        openPage("dashboard", firstPage);
    }

});
