
const express = require("express");

const app = express();
app.use(express.json());

let messages = [];
let activePlatform = "twitch";

app.get("/", (req, res) => {
    res.send("Roblox Chat Bridge is online!");
});

app.get("/messages", (req, res) => {
    const result = messages;
    messages = [];

    res.json({
        platform: activePlatform,
        messages: result
    });
});

app.post("/platform", (req, res) => {
    const platform = req.body.platform;

    if (!["twitch", "youtube"].includes(platform)) {
        return res.status(400).json({
            error: "Invalid platform"
        });
    }

    activePlatform = platform;
    messages = [];

    res.json({
        success: true,
        platform: activePlatform
    });
});

app.get("/status", (req, res) => {
    res.json({
        online: true,
        platform: activePlatform
    });
});

app.listen(process.env.PORT || 3000, () => {
    console.log("Roblox Chat Bridge started!");
});
