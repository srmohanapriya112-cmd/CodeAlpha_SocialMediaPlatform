
async function signup() {
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    try {
        const response = await fetch("/api/signup", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();
        document.getElementById("message").innerText = data.message;
    } catch (error) {
        document.getElementById("message").innerText = "Server error!";
    }
}

async function login() {
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    try {
        const response = await fetch("/api/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();
        document.getElementById("message").innerText = data.message;
    } catch (error) {
        document.getElementById("message").innerText = "Server error!";
    }
}

function logout() {
    document.getElementById("message").innerText =
        "You have logged out successfully!";
    document.getElementById("username").value = "";
    document.getElementById("password").value = "";
}

async function addPost() {
    const username = document.getElementById("username").value;
    const content = document.getElementById("postInput").value.trim();

    if (!username || !content) {
        alert("Please enter username and post!");
        return;
    }

    const response = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, content })
    });

    const data = await response.json();
    alert(data.message);

    document.getElementById("postInput").value = "";
    loadPosts();
}

async function loadPosts() {
    const response = await fetch("/api/posts");
    const posts = await response.json();

    const postsDiv = document.getElementById("posts");
    postsDiv.innerHTML = "";

    posts.forEach(post => {
        const div = document.createElement("div");
        div.className = "post";

        const paragraph = document.createElement("p");
        paragraph.textContent = post.content;

        const likeButton = document.createElement("button");
        likeButton.innerText = "❤️ " + post.likes + " Likes";
        likeButton.onclick = () => likePost(post.id);

        const deleteButton = document.createElement("button");
        deleteButton.innerText = "Delete";
        deleteButton.onclick = () => deletePost(post.id);

        div.append(paragraph, likeButton, deleteButton);
        postsDiv.appendChild(div);
    });
}

async function likePost(id) {
    await fetch(`/api/posts/${id}/like`, {
        method: "POST"
    });

    loadPosts();
}

async function deletePost(id) {
    await fetch(`/api/posts/${id}`, {
        method: "DELETE"
    });

    loadPosts();
}

// Profile Picture
document.getElementById("imageInput").addEventListener("change", function(event) {
    const file = event.target.files[0];

    if (file && file.type.startsWith("image/")) {
        document.getElementById("profilePic").src =
            URL.createObjectURL(file);
    }
});

loadPosts();
