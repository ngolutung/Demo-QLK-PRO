const express = require("express");
const bodyParser = require("body-parser");
const fs = require("fs");
const XLSX = require("xlsx");

const app = express();
app.use(bodyParser.json());
app.use(express.static("public"));

const USERS_FILE = "./data/users.json";

// Tạo thư mục data nếu chưa có
if (!fs.existsSync("./data")) {
    fs.mkdirSync("./data");
}

// Load user từ Excel
function loadUsersFromExcel() {
    const workbook = XLSX.readFile("users.xlsx");
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(sheet);

    const users = data.map(u => ({
        username: u.username,
        password: "123456",
        role: u.role
    }));

    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

// Nếu chưa có users.json thì tạo
if (!fs.existsSync(USERS_FILE)) {
    loadUsersFromExcel();
}

// API LOGIN
app.post("/login", (req, res) => {
    const { username, password, area } = req.body;
    const users = JSON.parse(fs.readFileSync(USERS_FILE));

    const user = users.find(u =>
        u.username === username &&
        u.password.toLowerCase() === password.toLowerCase()
    );

    if (!user) return res.json({ success: false });

    if (area === "XUONG")
        return res.json({ success: true, redirect: "/xuong.html" });

    if (area === "KHO")
        return res.json({ success: true, redirect: "/kho.html" });
});

// RESET PASSWORD
app.post("/reset", (req, res) => {
    const { username, newPassword } = req.body;

    if (newPassword.length < 6)
        return res.json({ success: false, msg: "Mật khẩu tối thiểu 6 ký tự" });

    let users = JSON.parse(fs.readFileSync(USERS_FILE));
    const user = users.find(u => u.username === username);

    if (!user) return res.json({ success: false, msg: "Không tồn tại user" });

    user.password = newPassword;
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));

    res.json({ success: true });
});

const path = require("path");

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public/login.html"));
});

app.listen(3000, () => {
    console.log("🚀 Server chạy tại http://localhost:3000/login.html");
});