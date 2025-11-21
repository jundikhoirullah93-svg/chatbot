document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');

    /**
     * Appends a styled message to the chat box.
     * @param {string} text - The text content of the message.
     * @param {string} sender - The sender ('user' or 'bot').
     * @returns {HTMLElement} The created message element.
     */
    const appendMessage = (text, sender) => {
        const messageWrapper = document.createElement('div');
        messageWrapper.classList.add('message-wrapper', `${sender}-wrapper`);

        const messageElement = document.createElement('div');
        messageElement.classList.add('message', `${sender}-message`);
        messageElement.textContent = text;

        messageWrapper.appendChild(messageElement);
        chatBox.appendChild(messageWrapper);
        chatBox.scrollTop = chatBox.scrollHeight;
        return messageElement;
    };

    /**
     * Appends a "thinking" indicator to the chat box.
     * @returns {HTMLElement} The message element for the indicator.
     */
    const appendThinkingMessage = () => {
        const messageWrapper = document.createElement('div');
        messageWrapper.classList.add('message-wrapper', 'bot-wrapper');

        const messageElement = document.createElement('div');
        messageElement.classList.add('message', 'bot-message', 'thinking');

        // Create the dot animation
        for (let i = 0; i < 3; i++) {
            const dot = document.createElement('span');
            dot.textContent = '.';
            messageElement.appendChild(dot);
        }

        messageWrapper.appendChild(messageElement);
        chatBox.appendChild(messageWrapper);
        chatBox.scrollTop = chatBox.scrollHeight;
        return messageElement;
    };


    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const userText = userInput.value.trim();

        if (!userText) {
            return;
        }

        // Add the user's message to the chat box
        appendMessage(userText, 'user');
        userInput.value = '';

        // Show a temporary "Thinking..." bot message
        const thinkingMessage = appendThinkingMessage();

        try {
            // Send the user's message to the backend API
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    conversation: [{ role: 'user', text: userText }],
                }),
            });

            if (!response.ok) {
                throw new Error('Network response was not ok.');
            }

            const data = await response.json();
            
            // Clear the thinking animation and replace content
            thinkingMessage.innerHTML = '';
            thinkingMessage.classList.remove('thinking');

            // Replace the "Thinking..." message with the AI's reply or an error
            if (data && data.result) {
                thinkingMessage.textContent = data.result;
            } else {
                thinkingMessage.textContent = 'Sorry, no response received.';
            }
        } catch (error) {
            console.error('Failed to get response from server:', error);
            // Clear the thinking animation and show error
            thinkingMessage.innerHTML = '';
            thinkingMessage.classList.remove('thinking');
            thinkingMessage.textContent = 'Failed to get response from server.';
        }
    });
});