
const express = require("express");
const { startTwitch, stopTwitch } = require("./twitch");

const app = express();
app.use(express.json());

let messages = [];
let activePlatform = "twitch";

const PORT = process.env.PORT || 3000;

function authenticate(req, res, next) {
    if (req.headers["x-bridge-secret"] !== process.env.BRIDGE_SECRET) {
        return res.status(401).json({ error: "Unauthorized" });
    }

    next();
}

function receiveMessage(data) {
    if (activePlatform !== "twitch") return;

    if (!["1", "2", "3"].includes(data.message)) return;

    messages.push(data);

    if (messages.length > 1000) {
        messages.shift();
    }

    console.log(data.username + " voted " + data.message);
}

app.get("/", (req, res) => {
    res.send("Roblox Chat Bridge is online!");
});

app.get("/messages", authenticate, (req, res) => {
    const result = messages;
    messages = [];

    res.json({
        platform: activePlatform,
        messages: result
    });
});

app.post("/platform", authenticate, async (req, res) => {
    const platform = req.body.platform;

    if (!["twitch", "youtube"].includes(platform)) {
        return res.status(400).json({
            error: "Invalid platform"
        });
    }

    try {
        if (activePlatform === "twitch") {
            await stopTwitch();
        }

        messages = [];
        activePlatform = platform;

        if (platform === "twitch") {
            await startTwitch(receiveMessage);
        }

        res.json({
            success: true,
            platform: activePlatform
        });

    } catch (error) {
        activePlatform = null;

        console.error(error);

        res.status(500).json({
            error: "Could not connect to platform"
        });
    }
});

app.get("/status", authenticate, (req, res) => {
    res.json({
        online: true,
        platform: activePlatform,
        queuedMessages: messages.length
    });
});

app.listen(PORT, async () => {
    console.log("Roblox Chat Bridge started on port " + PORT);

    try {
        await startTwitch(receiveMessage);
    } catch (error) {
        activePlatform = null;
        console.error("Twitch connection failed:", error);
    }
});
