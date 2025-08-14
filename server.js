import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const DATA_FILE = path.join(__dirname, "data.json");

function loadData() {
    if (!fs.existsSync(DATA_FILE)) {
        fs.writeFileSync(DATA_FILE, JSON.stringify({ groups: [] }, null, 2));
    }
    return JSON.parse(fs.readFileSync(DATA_FILE));
}

function saveData(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function moveItem(array, fromIndex, toIndex) {
    const item = array.splice(fromIndex, 1)[0];
    array.splice(toIndex, 0, item);
}

// --- API routes ---

app.get("/api/groups", (req, res) => {
    res.json(loadData());
});

app.post("/api/groups", (req, res) => {
    const data = loadData();
    const newGroup = { id: Date.now(), name: req.body.name, links: [] };
    data.groups.push(newGroup);
    saveData(data);
    res.json(newGroup);
});

app.put("/api/groups/:id", (req, res) => {
    const data = loadData();
    const group = data.groups.find(g => g.id == req.params.id);
    if (group) {
        group.name = req.body.name;
        saveData(data);
        res.json(group);
    } else {
        res.status(404).json({ error: "Group not found" });
    }
});

app.delete("/api/groups/:id", (req, res) => {
    let data = loadData();
    data.groups = data.groups.filter(g => g.id != req.params.id);
    saveData(data);
    res.json({ success: true });
});

app.post("/api/groups/:id/move", (req, res) => {
    const data = loadData();
    const index = data.groups.findIndex(g => g.id == req.params.id);
    if (index === -1) return res.status(404).json({ error: "Group not found" });
    moveItem(data.groups, index, req.body.direction === "up" ? index - 1 : index + 1);
    saveData(data);
    res.json({ success: true });
});

app.post("/api/groups/:id/links", (req, res) => {
    const data = loadData();
    const group = data.groups.find(g => g.id == req.params.id);
    if (group) {
        let icon = req.body.icon?.trim();
        if (!icon) {
            try {
                const url = new URL(req.body.url);
                icon = `${url.origin}/favicon.ico`;
            } catch {
                icon = "default.png";
            }
        }
        const newLink = { id: Date.now(), name: req.body.name, url: req.body.url, icon };
        group.links.push(newLink);
        saveData(data);
        res.json(newLink);
    } else {
        res.status(404).json({ error: "Group not found" });
    }
});

app.delete("/api/groups/:id/links/:linkId", (req, res) => {
    const data = loadData();
    const group = data.groups.find(g => g.id == req.params.id);
    if (group) {
        group.links = group.links.filter(l => l.id != req.params.linkId);
        saveData(data);
        res.json({ success: true });
    } else {
        res.status(404).json({ error: "Group not found" });
    }
});

app.post("/api/groups/:id/links/:linkId/move", (req, res) => {
    const data = loadData();
    const group = data.groups.find(g => g.id == req.params.id);
    if (!group) return res.status(404).json({ error: "Group not found" });

    const index = group.links.findIndex(l => l.id == req.params.linkId);
    if (index === -1) return res.status(404).json({ error: "Link not found" });

    moveItem(group.links, index, req.body.direction === "up" ? index - 1 : index + 1);
    saveData(data);
    res.json({ success: true });
});

app.listen(3000, () => console.log("🚀 CirmiReach running at http://localhost:3000"));
