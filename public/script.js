async function loadGroups() {
    const res = await fetch("/api/groups");
    const data = await res.json();
    const groupsDiv = document.getElementById("groups");
    groupsDiv.innerHTML = "";
    data.groups.forEach((group, gIndex) => {
        const div = document.createElement("div");
        div.className = "bg-gray-800 p-4 rounded";

        div.innerHTML = `
            <div class="flex justify-between items-center">
                <h2 class="font-bold">${group.name}</h2>
                <div>
                    <button onclick="moveGroup(${group.id}, 'up')" class="px-1">⬆️</button>
                    <button onclick="moveGroup(${group.id}, 'down')" class="px-1">⬇️</button>
                    <button onclick="deleteGroup(${group.id})" class="text-red-500">🗑</button>
                </div>
            </div>
            <div class="mt-2">
                ${group.links.map((l, i) => `
                    <div class="flex justify-between items-center p-1 hover:bg-gray-700 rounded">
                        <a href="${l.url}" target="_blank" class="flex items-center gap-2">
                            <img src="${l.icon}" alt="icon" class="w-5 h-5"> ${l.name}
                        </a>
                        <div>
                            <button onclick="moveLink(${group.id}, ${l.id}, 'up')" class="px-1">⬆️</button>
                            <button onclick="moveLink(${group.id}, ${l.id}, 'down')" class="px-1">⬇️</button>
                            <button onclick="deleteLink(${group.id}, ${l.id})" class="text-red-400">❌</button>
                        </div>
                    </div>
                `).join("")}
            </div>
            <div class="mt-2 space-y-1">
                <input type="text" placeholder="Name" id="name-${group.id}" class="text-black p-1 w-full">
                <input type="text" placeholder="URL" id="url-${group.id}" class="text-black p-1 w-full">
                <input type="text" placeholder="Icon URL (optional)" id="icon-${group.id}" class="text-black p-1 w-full">
                <button onclick="addLink(${group.id})" class="bg-blue-500 px-2 py-1 rounded w-full">+ Link</button>
            </div>
        `;
        groupsDiv.appendChild(div);
    });
}

async function addGroup() {
    const name = document.getElementById("newGroupName").value;
    if (!name) return;
    await fetch("/api/groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name })
    });
    document.getElementById("newGroupName").value = "";
    loadGroups();
}

async function deleteGroup(id) {
    await fetch(`/api/groups/${id}`, { method: "DELETE" });
    loadGroups();
}

async function moveGroup(id, direction) {
    await fetch(`/api/groups/${id}/move`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ direction })
    });
    loadGroups();
}

async function addLink(groupId) {
    const name = document.getElementById(`name-${groupId}`).value;
    const url = document.getElementById(`url-${groupId}`).value;
    const icon = document.getElementById(`icon-${groupId}`).value;
    if (!name || !url) return;
    await fetch(`/api/groups/${groupId}/links`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, url, icon })
    });
    loadGroups();
}

async function deleteLink(groupId, linkId) {
    await fetch(`/api/groups/${groupId}/links/${linkId}`, { method: "DELETE" });
    loadGroups();
}

async function moveLink(groupId, linkId, direction) {
    await fetch(`/api/groups/${groupId}/links/${linkId}/move`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ direction })
    });
    loadGroups();
}

function updateClock() {
    const now = new Date();
    document.getElementById("clock").textContent = now.toLocaleTimeString();
}
setInterval(updateClock, 1000);
updateClock();

document.getElementById("addGroupBtn").onclick = addGroup;
document.getElementById("themeToggle").onclick = () => {
    document.documentElement.classList.toggle("dark");
    document.documentElement.classList.toggle("light");
};

loadGroups();
