class ChatApp {
  constructor() {
    this.messageInput = document.getElementById("messageInput");
    this.sendButton = document.getElementById("sendButton");
    this.chatMessages = document.getElementById("chatMessages");
    this.loadingIndicator = document.getElementById("loadingIndicator");

    this.ollamaUrl = "/api/chat"; // Use the proxy server
    this.model = "gemma3:1b";

    this.initializeEventListeners();
  }

  initializeEventListeners() {
    // Send button click
    this.sendButton.addEventListener("click", () => this.sendMessage());

    // Enter key press
    this.messageInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        this.sendMessage();
      }
    });

    // Enable/disable send button based on input
    this.messageInput.addEventListener("input", () => {
      this.sendButton.disabled = this.messageInput.value.trim() === "";
    });

    // Initially disable send button
    this.sendButton.disabled = true;
  }

  async sendMessage() {
    const message = this.messageInput.value.trim();
    if (!message) return;

    // Add user message to chat
    this.addMessage(message, "user");

    // Clear input and disable send button
    this.messageInput.value = "";
    this.sendButton.disabled = true;

    // Show loading indicator
    this.showLoading();

    try {
      // Send message to Ollama API
      const response = await this.sendToOllama(message);

      // Hide loading indicator
      this.hideLoading();

      // Add bot response to chat
      this.addMessage(response, "bot");
    } catch (error) {
      // Hide loading indicator
      this.hideLoading();

      // Show error message
      this.addMessage(`Error: ${error.message}`, "bot");
      console.error("Error sending message to Ollama:", error);
    }
  }

  async sendToOllama(message) {
    const requestBody = {
      model: this.model,
      messages: [
        {
          role: "user",
          content: message,
        },
      ],
      stream: false,
    };

    const response = await fetch(this.ollamaUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    if (data.message && data.message.content) {
      return data.message.content;
    } else {
      throw new Error("Invalid response format from Ollama API");
    }
  }

  addMessage(content, sender) {
    const messageDiv = document.createElement("div");
    messageDiv.className = `message ${sender}-message`;

    const contentDiv = document.createElement("div");
    contentDiv.className = "message-content";
    contentDiv.textContent = content;

    messageDiv.appendChild(contentDiv);
    this.chatMessages.appendChild(messageDiv);

    // Scroll to bottom
    this.scrollToBottom();
  }

  showLoading() {
    this.loadingIndicator.style.display = "block";
  }

  hideLoading() {
    this.loadingIndicator.style.display = "none";
  }

  scrollToBottom() {
    this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
  }
}

// Initialize the chat app when the page loads
document.addEventListener("DOMContentLoaded", () => {
  new ChatApp();
});

// Add some utility functions for better UX
document.addEventListener("DOMContentLoaded", () => {
  // Focus on input when page loads
  const messageInput = document.getElementById("messageInput");
  messageInput.focus();

  // Add a welcome message after a short delay
  setTimeout(() => {
    const chatMessages = document.getElementById("chatMessages");
    if (chatMessages.children.length === 1) {
      // Only if there's just the initial welcome message
      const welcomeDiv = document.createElement("div");
      welcomeDiv.className = "message bot-message";
      welcomeDiv.innerHTML = `
                <div class="message-content">
                    💡 <strong>Consejo:</strong> Asegúrate de que Ollama esté ejecutándose en tu sistema y que el modelo 'gemma3:1b' esté disponible.
                </div>
            `;
      chatMessages.appendChild(welcomeDiv);
    }
  }, 2000);
});
