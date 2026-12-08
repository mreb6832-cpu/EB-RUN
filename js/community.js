
/* =========================================
   EB RUN — COMMUNITY ENGINE
   File: js/community.js
========================================= */

"use strict";

window.EBRun = window.EBRun || {};

EBRun.community = {
    posts: [],

    async init() {
        this.bindEvents();
        await this.loadPosts();
    },

    bindEvents() {
        const form = document.querySelector("[data-post-form]");

        if (form) {
            form.addEventListener("submit", async event => {
                event.preventDefault();

                const input = form.querySelector(
                    '[name="post-content"]'
                );

                if (!input || !input.value.trim()) return;

                const result = await this.createPost(input.value);

                if (result.success) {
                    input.value = "";
                    EBRun.notify("Post created!", "success");
                } else {
                    EBRun.notify(result.error, "error");
                }
            });
        }
    },

    async loadPosts() {
        // Supabase community loading will be connected later.
        this.renderPosts();
    },

    async createPost(content) {
        const user = await EBRun.auth.getUser();

        if (!user) {
            return {
                success: false,
                error: "Please sign in before posting."
            };
        }

        const text = String(content).trim();

        if (!text || text.length > 2000) {
            return {
                success: false,
                error: "Post must contain 1–2000 characters."
            };
        }

        // Database insertion will be implemented
        // after the Supabase database is configured.
        const post = {
            id: crypto.randomUUID(),
            userId: user.id,
            username:
                user.user_metadata?.username ||
                user.email?.split("@")[0] ||
                "Runner",
            content: text,
            likes: [],
            comments: [],
            createdAt: new Date().toISOString()
        };

        this.posts.unshift(post);
        this.renderPosts();

        return {
            success: true,
            post
        };
    },

    async toggleLike(postId) {
        const user = await EBRun.auth.getUser();

        if (!user) {
            EBRun.notify("Please sign in to like posts.", "error");
            return;
        }

        const post = this.posts.find(item => item.id === postId);

        if (!post) return;

        if (post.likes.includes(user.id)) {
            post.likes = post.likes.filter(id => id !== user.id);
        } else {
            post.likes.push(user.id);
        }

        this.renderPosts();
    },

    async addComment(postId, content) {
        const user = await EBRun.auth.getUser();

        if (!user) {
            return {
                success: false,
                error: "Please sign in to comment."
            };
        }

        const text = String(content).trim();

        if (!text || text.length > 1000) {
            return {
                success: false,
                error: "Comment must contain 1–1000 characters."
            };
        }

        const post = this.posts.find(item => item.id === postId);

        if (!post) {
            return {
                success: false,
                error: "Post not found."
            };
        }

        post.comments.push({
            id: crypto.randomUUID(),
            userId: user.id,
            username:
                user.user_metadata?.username || "Runner",
            content: text,
            createdAt: new Date().toISOString()
        });

        this.renderPosts();

        return { success: true };
    },

    renderPosts() {
        const container = document.querySelector(
            "[data-community-posts]"
        );

        if (!container) return;

        container.replaceChildren();

        if (!this.posts.length) {
            const empty = document.createElement("p");
            empty.textContent =
                "No posts yet. Be the first to share your journey!";
            container.appendChild(empty);
            return;
        }

        this.posts.forEach(post => {
            const article = document.createElement("article");
            article.className = "community-post";

            const heading = document.createElement("h3");
            heading.textContent = post.username;

            const content = document.createElement("p");
            content.textContent = post.content;

            const date = document.createElement("small");
            date.textContent = new Date(
                post.createdAt
            ).toLocaleString();

            const likeButton = document.createElement("button");
            likeButton.textContent = `♥ ${post.likes.length} Likes`;

            likeButton.addEventListener("click", () => {
                this.toggleLike(post.id);
            });

            const commentList = document.createElement("div");
            commentList.className = "community-comments";

            post.comments.forEach(comment => {
                const commentElement = document.createElement("p");
                commentElement.textContent =
                    `${comment.username}: ${comment.content}`;

                commentList.appendChild(commentElement);
            });

            const commentForm = document.createElement("form");
            const commentInput = document.createElement("input");
            const commentButton = document.createElement("button");

            commentInput.type = "text";
            commentInput.placeholder = "Write a comment...";
            commentInput.maxLength = 1000;
            commentInput.required = true;

            commentButton.type = "submit";
            commentButton.textContent = "Comment";

            commentForm.append(commentInput, commentButton);

            commentForm.addEventListener("submit", async event => {
                event.preventDefault();

                const result = await this.addComment(
                    post.id,
                    commentInput.value
                );

                if (result.success) {
                    commentInput.value = "";
                } else {
                    EBRun.notify(result.error, "error");
                }
            });

            article.append(
                heading,
                content,
                date,
                likeButton,
                commentList,
                commentForm
            );

            container.appendChild(article);
        });
    }
};

document.addEventListener("DOMContentLoaded", () => {
    if (document.querySelector("[data-community-posts]")) {
        EBRun.community.init();
    }
});
