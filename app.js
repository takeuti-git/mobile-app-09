// @ts-check

const API_URL = "https://script.google.com/macros/s/AKfycbyg2v4hJ2g8-iCe_nHjwy8N-vUDNy3t7zYIkouqehSMCfLVrXb-0VSG5psxPfvfdY6PYw/exec";

/**
 * @template {HTMLElement} T
 * @param {string} id
 * @returns {T}
 **/
const getElementById = (id) => {
    const el = document.getElementById(id);
    if (!el) {
        throw new Error();
    }
    return el;
};

/** @type {HTMLInputElement} */
const username = getElementById("username");
/** @type {HTMLInputElement} */
const message = getElementById("message");
/** @type {HTMLDivElement} */
const messages = getElementById("messages");
/** @type {HTMLButtonElement} */
const sendButton = getElementById("sendButton");
/** @type {HTMLDivElement} */
const statusEl = getElementById("status");


let isLoading = false;

async function getMessages() {
    if (isLoading) return;
    isLoading = true;
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error("HTTP Error: " + response.status);
        }

        const data = await response.json();

        displayMessages(data);

        statusEl.textContent = "メッセージを取得しました";
    } catch (error) {
        statusEl.textContent = "メッセージの取得に失敗しました";
        console.error(error);
    } finally {
        isLoading = false;
    }
}

/** @param {{ username: string, message: string, datetime: string, }[]} data */
function displayMessages(data) {
    messages.replaceChildren();
    for (const item of data) {
        const div = document.createElement("div");
        div.className = "message-item";
        const info = document.createElement("div");
        info.className = "message-info";
        const datetime = new Date(item.datetime);

        info.textContent = item.username + " " + datetime.toLocaleTimeString();

        const body = document.createElement("div");
        body.textContent = item.message;

        div.appendChild(info);
        div.appendChild(body);
        messages.appendChild(div);
    }

    messages.scrollTop = messages.scrollHeight;
}

/**
 * @param {string} name
 * @param {string} text
 * */
async function sendMessage(name, text) {
    if (name === "" || text === "") {
        statusEl.textContent = "ユーザー名とメッセージを入力してください";
        return;
    }

    const data = {
        username: name,
        message: text,
    };

    sendButton.disabled = true;

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            body: JSON.stringify(data),
        });

        if (!response.ok) {
            throw new Error("HTTP Error: " + response.status);
        }

        /** @type {{ success: boolean, error: string }} */
        const result = await response.json();

        if (!result.success) {
            throw new Error(result.error);
        }

        message.value = "";

        await getMessages();
    } catch (error) {
        statusEl.textContent = "メッセージの送信に失敗しました";
        console.error(error);
    } finally {
        sendButton.disabled = false;
    }
}

getMessages();
sendButton.addEventListener("click", () => (
    sendMessage(username.value.trim(), message.value.trim())
));

setInterval(getMessages, 10000);

