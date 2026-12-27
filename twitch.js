
const tmi = require("tmi.js");

let client;

async function startTwitch(onMessage) {
    if (client) return;

    const username = process.env.TWITCH_USERNAME;
    const token = process.env.TWITCH_OAUTH;
    const channel = process.env.TWITCH_CHANNEL;

    if (!username || !token || !channel) {
        throw new Error("Missing Twitch environment variables");
    }

    client = new tmi.Client({
        options: {
            debug: false
        },
        identity: {
            username: username,
            password: token.startsWith("oauth:")
                ? token
                : `oauth:${token}`
        },
        channels: [channel]
    });

    client.on("message", (channel, tags, message, self) => {
        if (self) return;

        onMessage({
            username: tags.username,
            userid: tags["user-id"],
            message: message.trim()
        });
    });

    try {
        await client.connect();
        console.log("Connected to Twitch!");
    } catch (error) {
        client = null;
        throw error;
    }
}

async function stopTwitch() {
    if (!client) return;

    const oldClient = client;
    client = null;

    await oldClient.disconnect();
    console.log("Disconnected from Twitch!");
}

module.exports = {
    startTwitch,
    stopTwitch
};
