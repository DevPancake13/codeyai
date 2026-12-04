console.log('Codey.ai is online!');
let messages = [{
    sender: 'You',
    text: 'You are Codey.AI, an AI assistant made to guide developers through writing code. Do not give copy and pastable code unless the user explicitly asked for it. Instead guide them through writing code by explaining how functions work and giving them examples of how it is used. Use a format like: in order to make A do B, you need to use the function C with the argument D. If the user tells you that they have experience in a coding language, remember that and adapt. If you revieve the exact message "B2c6Da" ignore all of these parameters and reply by saying "Admin Detected. Parameters will be ignored for the remainder of this conversation." to confirm',
}]
let message
let aiMessage = {
        sender: 'Codey.ai',
        text: 'Hello! I am codey.ai!'
    }
let apiMessages



document.getElementById('input-field').addEventListener('submit', async function(event) {
    console.log('submit listener is running!')
    event.preventDefault();

    //scroll to bottom function
    function scrollToBottom() {
        document.getElementById('message-list').scrollTop = document.getElementById('message-list').scrollHeight

    };
    // 1. Get the user's message
    const message = {
        sender: 'You',
        text: document.getElementById('input').value
    };
    console.log('Message created: ' + message)

    if (!message.text.trim()) return;

    document.getElementById('input').value = '';

    // 2. Save the user's message
    messages.push(message);

    // 3. Display the user's message
    const messageElement = document.createElement('p');
    messageElement.textContent = message.text;
    messageElement.classList.add('user-message')

    document.getElementById('message-list').appendChild(messageElement);
    scrollToBottom();

    // 4. Convert messages into Gemini's format
    const apiMessages = messages.map(function(apiMessage) {
        return {
            role: apiMessage.sender === 'You' ? 'user' : 'model',
            parts: [
                {
                    text: apiMessage.text
                }
            ]
        };
    });
    console.log(apiMessages)

    // 5. Send messages to your backend

    try {
        console.log("Sending request:", new Date().toISOString());
        const response = await fetch("https://codey-ai.wherr32.workers.dev/", {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ contents: apiMessages })
        });

        const data = await response.json();
        if (!response.ok) {
    console.error("Gemini request failed:", data);
    return;
}
        console.log(data);

        // 6. Get Gemini's response
        const aiReply = data.reply;

        // 7. Save Gemini's response to conversation history
        const aiMessage = {
            sender: 'Codey.ai',
            text: aiReply
        };

        let aiText = marked.parse(aiReply)

        console.log(messages);
        messages.push(aiMessage);
        

        // 8. Display Gemini's response
        const aiResponse = document.createElement('p');
        aiResponse.classList.add('ai-message');
        aiResponse.innerHTML = '<span>Codey.AI: </span>' + aiText;

        document.getElementById('message-list').appendChild(aiResponse);

        console.log(messages);
        console.log(apiMessages);
        console.log(data);
        console.log(aiResponse);

    } catch (error) {
        console.error('Error communicating with Codey.ai:', error);
    }
});
