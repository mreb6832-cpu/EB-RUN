
/* =========================================
   EB RUN — FRIENDS SYSTEM
   File: js/friends.js
========================================= */

"use strict";

window.EBRun = window.EBRun || {};

EBRun.friends = {
    friends: [],
    requests: [],

    async init() {
        const user = await EBRun.auth.getUser();

        if (!user) return;

        this.renderFriends();
        this.renderRequests();
    },

    async searchUsers(searchTerm) {
        const query = String(searchTerm).trim();

        if (query.length < 2) {
            return {
                success: false,
                error: "Enter at least 2 characters."
            };
        }

        // Supabase user search will be connected later.
        return {
            success: true,
            users: []
        };
    },

    async sendRequest(userId) {
        const currentUser = await EBRun.auth.getUser();

        if (!currentUser) {
            return {
                success: false,
                error: "Please sign in first."
            };
        }

        if (!userId || userId === currentUser.id) {
            return {
                success: false,
                error: "Invalid friend request."
            };
        }

        if (this.friends.includes(userId)) {
            return {
                success: false,
                error: "You are already friends."
            };
        }

        const exists = this.requests.some(
            request =>
                request.from === currentUser.id &&
                request.to === userId
        );

        if (exists) {
            return {
                success: false,
                error: "Request already sent."
            };
        }

        // Database insertion will be implemented later.
        this.requests.push({
            id: crypto.randomUUID(),
            from: currentUser.id,
            to: userId,
            status: "pending",
            createdAt: new Date().toISOString()
        });

        EBRun.notify("Friend request prepared.", "success");

        return { success: true };
    },

    async acceptRequest(requestId) {
        const request = this.requests.find(
            item => item.id === requestId
        );

        if (!request) {
            return {
                success: false,
                error: "Request not found."
            };
        }

        const currentUser = await EBRun.auth.getUser();

        if (!currentUser || request.to !== currentUser.id) {
            return {
                success: false,
                error: "You cannot accept this request."
            };
        }

        this.friends.push(request.from);

        this.requests = this.requests.filter(
            item => item.id !== requestId
        );

        this.renderFriends();
        this.renderRequests();

        return { success: true };
    },

    async rejectRequest(requestId) {
        const currentUser = await EBRun.auth.getUser();

        const request = this.requests.find(
            item => item.id === requestId
        );

        if (!request || !currentUser || request.to !== currentUser.id) {
            return {
                success: false,
                error: "Request not found."
            };
        }

        this.requests = this.requests.filter(
            item => item.id !== requestId
        );

        this.renderRequests();

        return { success: true };
    },

    renderFriends() {
        const container = document.querySelector(
            "[data-friends-list]"
        );

        if (!container) return;

        container.replaceChildren();

        if (!this.friends.length) {
            const empty = document.createElement("p");
            empty.textContent = "Your friends will appear here.";
            container.appendChild(empty);
            return;
        }

        this.friends.forEach(friendId => {
            const item = document.createElement("div");
            item.className = "friend-item";
            item.textContent = `Runner ${friendId.slice(0, 8)}`;

            container.appendChild(item);
        });
    },

    renderRequests() {
        const container = document.querySelector(
            "[data-friend-requests]"
        );

        if (!container) return;

        container.replaceChildren();

        const currentUserRequest = this.requests.filter(
            request => request.status === "pending"
        );

        if (!currentUserRequest.length) {
            const empty = document.createElement("p");
            empty.textContent = "No pending requests.";
            container.appendChild(empty);
            return;
        }

        currentUserRequest.forEach(request => {
            const item = document.createElement("div");
            item.className = "friend-request";

            const title = document.createElement("p");
            title.textContent =
                `Runner ${request.from.slice(0, 8)}`;

            const accept = document.createElement("button");
            accept.textContent = "Accept";

            accept.addEventListener("click", async () => {
                const result = await this.acceptRequest(request.id);

                if (result.success) {
                    EBRun.notify("Friend request accepted!", "success");
                }
            });

            const reject = document.createElement("button");
            reject.textContent = "Decline";

            reject.addEventListener("click", async () => {
                await this.rejectRequest(request.id);
            });

            item.append(title, accept, reject);
            container.appendChild(item);
        });
    }
};

document.addEventListener("DOMContentLoaded", () => {
    if (
        document.querySelector("[data-friends-list]") ||
        document.querySelector("[data-friend-requests]")
    ) {
        EBRun.friends.init();
    }
});
