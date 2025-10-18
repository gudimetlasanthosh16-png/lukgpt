// DOM Elements
const chatHistory = document.getElementById('chatHistory');
const userInput = document.getElementById('userInput');
const sendButton = document.getElementById('sendButton');
const typingIndicator = document.getElementById('typingIndicator');
const clearButton = document.getElementById('clearButton');
const exportButton = document.getElementById('exportButton');
const voiceButton = document.getElementById('voiceButton');
const themeButton = document.getElementById('themeButton');
const saveButton = document.getElementById('saveButton');
const loadButton = document.getElementById('loadButton');
const menuButton = document.getElementById('menuButton');
const sideDrawer = document.getElementById('sideDrawer');
const closeDrawer = document.getElementById('closeDrawer');
const drawerOverlay = document.getElementById('drawerOverlay');

// Speech recognition variables
let recognition;
let isRecording = false;

// Theme variables
let isDarkTheme = true;

// Mobile detection
const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

// Create stars for background effect
function createStars() {
    const starsContainer = document.createElement('div');
    starsContainer.className = 'stars';
    
    // Reduce number of stars on mobile for performance
    const starCount = isMobile ? 100 : 150;
    
    for (let i = 0; i < starCount; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        star.style.left = `${Math.random() * 100}%`;
        star.style.top = `${Math.random() * 100}%`;
        star.style.width = `${Math.random() * 3 + 1}px`;
        star.style.height = star.style.width;
        star.style.setProperty('--duration', `${Math.random() * 5 + 3}s`);
        star.style.animationDelay = `${Math.random() * 5}s`;
        star.style.opacity = Math.random() * 0.8 + 0.2;
        starsContainer.appendChild(star);
    }
    
    document.body.appendChild(starsContainer);
}

// Toggle side drawer
function toggleDrawer() {
    sideDrawer.classList.toggle('open');
    drawerOverlay.classList.toggle('active');
}

// Close drawer
function closeDrawerFunc() {
    sideDrawer.classList.remove('open');
    drawerOverlay.classList.remove('active');
}

// Initialize speech recognition
function initSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';
        
        recognition.onresult = function(event) {
            const transcript = event.results[0][0].transcript;
            userInput.value = transcript;
            userInput.dispatchEvent(new Event('input'));
            
            // Add visual feedback
            voiceButton.style.transform = 'scale(0.9)';
            setTimeout(() => {
                voiceButton.style.transform = 'scale(1)';
            }, 200);
        };
        
        recognition.onerror = function(event) {
            console.error('Speech recognition error', event.error);
            stopRecording();
            
            // Add error feedback
            voiceButton.style.backgroundColor = 'rgba(255, 50, 50, 0.5)';
            setTimeout(() => {
                voiceButton.style.backgroundColor = 'rgba(102, 126, 234, 0.2)';
            }, 1000);
        };
        
        recognition.onend = function() {
            stopRecording();
        };
    } else {
        voiceButton.style.display = 'none';
        console.warn('Speech recognition not supported in this browser');
    }
}

// Start voice recording
function startRecording() {
    if (!recognition) return;
    
    try {
        recognition.start();
        isRecording = true;
        voiceButton.classList.add('recording');
        voiceButton.innerHTML = '<i class="fas fa-stop"></i>';
        
        // Add animation
        voiceButton.style.animation = 'pulseRed 1s infinite';
    } catch (error) {
        console.error('Error starting speech recognition:', error);
        stopRecording();
    }
}

// Stop voice recording
function stopRecording() {
    if (!recognition) return;
    
    try {
        recognition.stop();
    } catch (error) {
        console.error('Error stopping speech recognition:', error);
    }
    
    isRecording = false;
    voiceButton.classList.remove('recording');
    voiceButton.innerHTML = '<i class="fas fa-microphone"></i>';
    voiceButton.style.animation = 'none';
}

// Toggle theme
async function toggleTheme() {
    isDarkTheme = !isDarkTheme;
    
    // Save theme preference
    try {
        await window.lukgptDB.saveSetting('theme', isDarkTheme ? 'dark' : 'light');
    } catch (error) {
        console.warn('Could not save theme preference:', error);
    }
    
    // Add transition effect
    document.body.style.transition = 'background 0.5s ease';
    
    // Update theme button icon with animation
    themeButton.innerHTML = isDarkTheme 
        ? '<i class="fas fa-moon"></i> <span>Dark Mode</span>' 
        : '<i class="fas fa-sun"></i> <span>Light Mode</span>';
    
    themeButton.style.transform = 'rotate(180deg)';
    setTimeout(() => {
        themeButton.style.transform = 'rotate(0deg)';
    }, 300);
    
    // Update body class
    document.body.classList.toggle('light-theme', !isDarkTheme);
    
    // Update container class
    document.querySelector('.container').classList.toggle('light-theme', !isDarkTheme);
    
    // Update header class
    document.querySelector('header').classList.toggle('light-theme', !isDarkTheme);
    
    // Update chat container class
    document.querySelector('.chat-container').classList.toggle('light-theme', !isDarkTheme);
    
    // Update chat history class
    chatHistory.classList.toggle('light-theme', !isDarkTheme);
    
    // Update input area class
    document.querySelector('.input-area').classList.toggle('light-theme', !isDarkTheme);
    
    // Update text input
    userInput.classList.toggle('light-theme', !isDarkTheme);
    
    // Update send button
    sendButton.classList.toggle('light-theme', !isDarkTheme);
    
    // Update typing indicator
    const typingDots = document.querySelector('.typing-dots');
    if (typingDots) {
        typingDots.classList.toggle('light-theme', !isDarkTheme);
    }
    
    // Update side drawer
    sideDrawer.classList.toggle('light-theme', !isDarkTheme);
    
    // Update drawer header
    document.querySelector('.drawer-header').classList.toggle('light-theme', !isDarkTheme);
    
    // Update drawer sections
    const drawerSections = document.querySelectorAll('.drawer-section');
    drawerSections.forEach(section => {
        section.classList.toggle('light-theme', !isDarkTheme);
    });
    
    // Update drawer buttons
    const drawerButtons = document.querySelectorAll('.drawer-button');
    drawerButtons.forEach(button => {
        button.classList.toggle('light-theme', !isDarkTheme);
    });
    
    // Update info items
    const infoItems = document.querySelectorAll('.info-item');
    infoItems.forEach(item => {
        item.classList.toggle('light-theme', !isDarkTheme);
    });
    
    // Update close drawer button
    closeDrawer.classList.toggle('light-theme', !isDarkTheme);
    
    // Update menu button
    menuButton.classList.toggle('light-theme', !isDarkTheme);
    
    // Update all message content
    const messageContents = document.querySelectorAll('.message-content');
    messageContents.forEach(content => {
        content.classList.toggle('light-theme', !isDarkTheme);
        
        // Update timestamps
        const timestamp = content.querySelector('.timestamp');
        if (timestamp) {
            timestamp.classList.toggle('light-theme', !isDarkTheme);
        }
    });
    
    // Update all pre elements (code blocks)
    const preElements = document.querySelectorAll('pre');
    preElements.forEach(pre => {
        pre.classList.toggle('light-theme', !isDarkTheme);
    });
    
    // Update code copy buttons
    const copyButtons = document.querySelectorAll('.code-copy-btn');
    copyButtons.forEach(button => {
        button.classList.toggle('light-theme', !isDarkTheme);
    });
    
    // Close drawer after theme change
    closeDrawerFunc();
}

// Add entrance animations to elements
function animateEntrance() {
    const elements = [
        document.querySelector('header'),
        document.querySelector('.chat-container'),
        document.querySelector('.input-area'),
        document.querySelector('footer')
    ];
    
    elements.forEach((el, index) => {
        if (el) {
            el.style.opacity = '0';
            el.style.transform = 'translateY(20px)';
            setTimeout(() => {
                el.style.transition = 'all 0.5s ease-out';
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
            }, 300 + (index * 200));
        }
    });
}

// Save chat history
async function saveChatHistory() {
    // In this implementation, chat history is automatically saved
    // But we can add a manual save confirmation
    showSaveConfirmation();
    
    // Close drawer
    closeDrawerFunc();
}

// Load chat history from database
async function loadChatHistory() {
    try {
        const chatHistoryData = await window.lukgptDB.getChatHistory();
        
        if (chatHistoryData && chatHistoryData.length > 0) {
            // Clear current chat except welcome message
            const firstMessage = chatHistory.firstElementChild;
            chatHistory.innerHTML = '';
            chatHistory.appendChild(firstMessage.cloneNode(true));
            
            // Add saved messages
            chatHistoryData.forEach(msg => {
                addMessageToChat(msg.content, msg.sender, msg.timestamp, false);
            });
            
            // Apply theme if needed
            if (!isDarkTheme) {
                applyLightThemeToMessages();
            }
            
            // Scroll to bottom
            scrollToBottom();
        }
    } catch (error) {
        console.error('Error loading chat history:', error);
    }
    
    // Close drawer
    closeDrawerFunc();
}

// Show save confirmation
function showSaveConfirmation() {
    // Create confirmation element
    const confirmation = document.createElement('div');
    confirmation.className = 'message bot-message';
    confirmation.innerHTML = `
        <div class="avatar bot-avatar">
            <i class="fas fa-robot"></i>
        </div>
        <div class="message-content">
            <p>Chat history saved successfully! <i class="fas fa-check-circle"></i></p>
            <div class="timestamp">Just now</div>
        </div>
    `;
    
    // Add to chat
    chatHistory.appendChild(confirmation);
    
    // Apply theme if needed
    if (!isDarkTheme) {
        const contentElement = confirmation.querySelector('.message-content');
        contentElement.classList.add('light-theme');
        const timestamp = contentElement.querySelector('.timestamp');
        timestamp.classList.add('light-theme');
    }
    
    // Add animation
    confirmation.style.opacity = '0';
    confirmation.style.transform = 'translateX(-50px)';
    setTimeout(() => {
        confirmation.style.transition = 'all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
        confirmation.style.opacity = '1';
        confirmation.style.transform = 'translateX(0)';
    }, 10);
    
    // Remove after 3 seconds
    setTimeout(() => {
        confirmation.style.opacity = '0';
        confirmation.style.transform = 'translateX(-50px)';
        setTimeout(() => {
            confirmation.remove();
        }, 500);
    }, 3000);
    
    scrollToBottom();
}

// Apply light theme to all messages
function applyLightThemeToMessages() {
    const messageContents = document.querySelectorAll('.message-content');
    messageContents.forEach(content => {
        content.classList.add('light-theme');
        const timestamp = content.querySelector('.timestamp');
        if (timestamp) {
            timestamp.classList.add('light-theme');
        }
    });
    
    const preElements = document.querySelectorAll('pre');
    preElements.forEach(pre => {
        pre.classList.add('light-theme');
    });
    
    const copyButtons = document.querySelectorAll('.code-copy-btn');
    copyButtons.forEach(button => {
        button.classList.add('light-theme');
    });
}

// Copy code to clipboard
function copyCodeToClipboard(codeElement) {
    const codeText = codeElement.textContent;
    navigator.clipboard.writeText(codeText).then(() => {
        // Show copied feedback
        const copyButton = codeElement.closest('.code-container').querySelector('.code-copy-btn');
        const originalText = copyButton.textContent;
        copyButton.textContent = 'Copied!';
        copyButton.classList.add('copied');
        
        setTimeout(() => {
            copyButton.textContent = originalText;
            copyButton.classList.remove('copied');
        }, 2000);
    }).catch(err => {
        console.error('Failed to copy code: ', err);
    });
}

// OpenRouter API configuration
const API_KEY = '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';
const API_URL = 'https://openrouter.ai/api/v1/chat/completions';

// Auto-resize textarea with animation
userInput.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = (this.scrollHeight) + 'px';
    
    // Limit height on mobile
    if (isMobile && this.scrollHeight > 120) {
        this.style.height = '120px';
        this.style.overflowY = 'scroll';
    } else {
        this.style.overflowY = 'hidden';
    }
    
    // Add subtle animation when resizing
    this.style.transition = 'height 0.2s ease, box-shadow 0.3s ease';
    
    // Add visual feedback
    this.style.boxShadow = '0 5px 15px rgba(102, 126, 234, 0.3)';
    setTimeout(() => {
        this.style.boxShadow = '0 5px 15px rgba(0, 0, 0, 0.1)';
    }, 300);
});

// Send message on button click
sendButton.addEventListener('click', sendMessage);

// Menu button to toggle drawer
menuButton.addEventListener('click', toggleDrawer);

// Close drawer button
closeDrawer.addEventListener('click', closeDrawerFunc);

// Drawer overlay to close drawer
drawerOverlay.addEventListener('click', closeDrawerFunc);

// Clear chat history with animation
clearButton.addEventListener('click', async function() {
    if (confirm('Are you sure you want to clear the chat history?')) {
        try {
            // Clear database
            await window.lukgptDB.clearChatHistory();
        } catch (error) {
            console.warn('Could not clear database:', error);
        }
        
        // Animate existing messages out
        const messages = chatHistory.querySelectorAll('.message');
        messages.forEach((message, index) => {
            setTimeout(() => {
                message.style.transition = 'all 0.3s ease';
                message.style.opacity = '0';
                message.style.transform = 'translateY(-20px)';
            }, index * 50);
        });
        
        // Remove messages after animation
        setTimeout(() => {
            // Keep the first welcome message
            const firstMessage = chatHistory.firstElementChild;
            chatHistory.innerHTML = '';
            chatHistory.appendChild(firstMessage.cloneNode(true));
            
            // Update theme for new elements
            if (!isDarkTheme) {
                const newMessageContent = chatHistory.querySelector('.message-content');
                if (newMessageContent) {
                    newMessageContent.classList.add('light-theme');
                    const newTimestamp = newMessageContent.querySelector('.timestamp');
                    if (newTimestamp) {
                        newTimestamp.classList.add('light-theme');
                    }
                }
            }
        }, messages.length * 50 + 200);
    }
    
    // Close drawer
    closeDrawerFunc();
});

// Export chat history with animation
exportButton.addEventListener('click', async function() {
    try {
        const exportData = await window.lukgptDB.exportChatHistory();
        
        // Create download link
        const blob = new Blob([exportData], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `lukgpt-chat-${new Date().toISOString().slice(0, 10)}.txt`;
        document.body.appendChild(a);
        
        // Add animation to download button
        a.style.opacity = '0';
        a.style.transform = 'scale(0.8)';
        setTimeout(() => {
            a.style.transition = 'all 0.3s ease';
            a.style.opacity = '1';
            a.style.transform = 'scale(1)';
        }, 10);
        
        a.click();
        
        // Clean up with animation
        setTimeout(() => {
            a.style.opacity = '0';
            a.style.transform = 'scale(0.8)';
            setTimeout(() => {
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            }, 300);
        }, 100);
    } catch (error) {
        console.error('Error exporting chat history:', error);
        alert('Error exporting chat history. Please try again.');
    }
    
    // Close drawer
    closeDrawerFunc();
});

// Voice input button with animation
voiceButton.addEventListener('click', function() {
    if (isRecording) {
        stopRecording();
    } else {
        startRecording();
    }
    
    // Close drawer
    closeDrawerFunc();
});

// Save chat button
saveButton.addEventListener('click', saveChatHistory);

// Load chat button
loadButton.addEventListener('click', loadChatHistory);

// Toggle theme with animation
themeButton.addEventListener('click', toggleTheme);

// Send message on Enter key (without Shift)
userInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

// Add hover effects to messages
document.addEventListener('mouseover', function(e) {
    if (e.target.closest('.message-content')) {
        const message = e.target.closest('.message');
        message.style.transform = 'translateY(-2px)';
        message.style.transition = 'transform 0.3s ease';
    }
});

document.addEventListener('mouseout', function(e) {
    if (e.target.closest('.message-content')) {
        const message = e.target.closest('.message');
        message.style.transform = 'translateY(0)';
    }
});

// Send message function
async function sendMessage() {
    const message = userInput.value.trim();
    if (!message) return;

    // Add user message to chat and database
    await addMessageToChat(message, 'user');
    
    // Clear input and reset height
    userInput.value = '';
    userInput.style.height = 'auto';
    
    // Show typing indicator with animation
    typingIndicator.classList.add('active');
    scrollToBottom();
    
    // Add bounce animation to typing indicator
    const typingDots = typingIndicator.querySelectorAll('.typing-dots span');
    typingDots.forEach((dot, index) => {
        dot.style.animation = `typing 1.5s infinite ease-in-out ${index * 0.2}s`;
    });
    
    try {
        // Get AI response from OpenRouter API
        const aiResponse = await getAIResponse(message);
        
        // Hide typing indicator
        typingIndicator.classList.remove('active');
        
        // Add AI response to chat and database
        await addMessageToChat(aiResponse, 'bot');
    } catch (error) {
        // Hide typing indicator
        typingIndicator.classList.remove('active');
        
        // Show error message
        await addMessageToChat('Sorry, I encountered an error. Please try again.', 'bot');
        console.error('API Error:', error);
    }
}

// Add message to chat history with enhanced animations
async function addMessageToChat(content, sender, timestamp = null, saveToHistory = true) {
    // Save to database if needed
    if (saveToHistory) {
        if (!timestamp) {
            timestamp = new Date().toISOString();
        }
        try {
            await window.lukgptDB.saveMessage(sender, content, timestamp);
        } catch (error) {
            console.warn('Could not save message to database:', error);
        }
    }
    
    // Check if this is a code block message (separate container)
    if (sender === 'bot' && content.startsWith('</p></div></div></div><div class="message bot-message">')) {
        // This is a code block, so we need to handle it differently
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = content;
        
        // Add the code message to chat
        chatHistory.appendChild(tempDiv);
        
        // Apply animations and highlighting to the newly added elements
        const newMessages = tempDiv.querySelectorAll('.message');
        newMessages.forEach((messageDiv, index) => {
            // Add entrance animation
            messageDiv.style.opacity = '0';
            messageDiv.style.transform = 'translateX(-50px)';
            
            setTimeout(() => {
                messageDiv.style.transition = 'all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
                messageDiv.style.opacity = '1';
                messageDiv.style.transform = 'translateX(0)';
            }, 10 + (index * 100));
            
            // Apply theme class if needed
            if (!isDarkTheme) {
                const contentElement = messageDiv.querySelector('.message-content');
                if (contentElement) {
                    contentElement.classList.add('light-theme');
                    const timestamp = contentElement.querySelector('.timestamp');
                    if (timestamp) {
                        timestamp.classList.add('light-theme');
                    }
                }
            }
            
            // Apply syntax highlighting to code blocks and add copy buttons
            const codeBlocks = messageDiv.querySelectorAll('pre code');
            codeBlocks.forEach((block) => {
                hljs.highlightElement(block);
                
                // Add copy button
                const codeContainer = block.closest('.code-container');
                if (codeContainer && !codeContainer.querySelector('.code-copy-btn')) {
                    const copyButton = document.createElement('button');
                    copyButton.className = 'code-copy-btn';
                    copyButton.innerHTML = '<i class="fas fa-copy"></i> Copy';
                    if (!isDarkTheme) {
                        copyButton.classList.add('light-theme');
                    }
                    copyButton.addEventListener('click', () => copyCodeToClipboard(block));
                    codeContainer.appendChild(copyButton);
                }
            });
        });
        
        // Scroll to bottom with smooth animation
        scrollToBottom();
        return;
    }
    
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', `${sender}-message`);
    
    // Get current time for timestamp if not provided
    if (!timestamp) {
        timestamp = new Date().toISOString();
    }
    
    // Format timestamp for display
    const displayTimestamp = new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    // Process content to separate code blocks
    const processedContent = processContent(content);
    
    messageDiv.innerHTML = `
        <div class="avatar ${sender}-avatar">
            <i class="fas ${sender === 'user' ? 'fa-user' : 'fa-robot'}"></i>
        </div>
        <div class="message-content">
            <p>${processedContent}</p>
            <div class="timestamp">${displayTimestamp}</div>
        </div>
    `;
    
    // Add entrance animation
    messageDiv.style.opacity = '0';
    messageDiv.style.transform = sender === 'user' ? 'translateX(50px)' : 'translateX(-50px)';
    
    chatHistory.appendChild(messageDiv);
    
    // Animate entrance with staggered effect
    setTimeout(() => {
        messageDiv.style.transition = 'all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
        messageDiv.style.opacity = '1';
        messageDiv.style.transform = 'translateX(0)';
    }, 10);
    
    // Add slight delay for content reveal
    const contentElement = messageDiv.querySelector('.message-content');
    const paragraphElement = contentElement.querySelector('p');
    paragraphElement.style.opacity = '0';
    
    // Apply theme class if needed
    if (!isDarkTheme) {
        contentElement.classList.add('light-theme');
        const timestampElement = contentElement.querySelector('.timestamp');
        if (timestampElement) {
            timestampElement.classList.add('light-theme');
        }
    }
    
    setTimeout(() => {
        paragraphElement.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
        paragraphElement.style.opacity = '1';
        
        // Apply syntax highlighting to code blocks and add copy buttons
        contentElement.querySelectorAll('pre code').forEach((block) => {
            hljs.highlightElement(block);
            
            // Add copy button
            const codeContainer = block.closest('.code-container');
            if (codeContainer && !codeContainer.querySelector('.code-copy-btn')) {
                const copyButton = document.createElement('button');
                copyButton.className = 'code-copy-btn';
                copyButton.innerHTML = '<i class="fas fa-copy"></i> Copy';
                if (!isDarkTheme) {
                    copyButton.classList.add('light-theme');
                }
                copyButton.addEventListener('click', () => copyCodeToClipboard(block));
                codeContainer.appendChild(copyButton);
            }
        });
    }, 150);
    
    // Add floating effect to message
    messageDiv.style.animation = 'floatContainer 4s ease-in-out infinite alternate';
    
    // Scroll to bottom with smooth animation
    scrollToBottom();
}

// Process content to separate code blocks into their own containers
function processContent(content) {
    // Convert markdown code blocks to HTML
    let processedContent = content;
    
    // Handle code blocks with language specification - create separate containers for code
    processedContent = processedContent.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
        const language = lang || 'plaintext';
        return `</p></div></div></div><div class="message bot-message"><div class="avatar bot-avatar"><i class="fas fa-robot"></i></div><div class="message-content"><div class="code-container"><pre><code class="language-${language}">${escapeHtml(code.trim())}</code></pre></div>`;
    });
    
    // Handle inline code
    processedContent = processedContent.replace(/`([^`]+)`/g, '<code>$1</code>');
    
    // Convert line breaks to <br> tags for proper formatting
    processedContent = processedContent.replace(/\n/g, '<br>');
    
    return processedContent;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    
    return text.replace(/[&<>"']/g, function(m) { return map[m]; });
}

// Scroll to bottom of chat history with animation
function scrollToBottom() {
    // Add smooth scrolling with easing
    const scrollOptions = {
        top: chatHistory.scrollHeight,
        behavior: isMobile ? 'auto' : 'smooth' // Instant scroll on mobile for better performance
    };
    
    // For better browser support
    if ('scrollBehavior' in document.documentElement.style) {
        chatHistory.scrollTo(scrollOptions);
    } else {
        // Fallback for older browsers
        chatHistory.scrollTop = chatHistory.scrollHeight;
    }
}

// Get AI response from OpenRouter API
async function getAIResponse(userMessage) {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${API_KEY}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': window.location.href,
                'X-Title': 'LukGPT'
            },
            body: JSON.stringify({
                model: 'mistralai/mistral-7b-instruct',
                messages: [
                    { 
                        role: 'user', 
                        content: `You are LukGPT, an advanced AI assistant. Respond in a friendly and professional manner. Provide detailed but concise answers. When providing code examples, format them in separate code blocks using proper language specification. User question: ${userMessage}` 
                    }
                ],
                temperature: 0.7,
                max_tokens: 500
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error('API Error Details:', errorData);
            throw new Error(`API request failed with status ${response.status}`);
        }
        
        const data = await response.json();
        return data.choices[0].message.content.trim();
    } catch (error) {
        // Fallback to simulated responses if API fails
        console.warn('API failed, using fallback responses:', error);
        return generateSimulatedResponse(userMessage);
    }
}

// Generate simulated response (fallback)
function generateSimulatedResponse(userMessage) {
    // Convert to lowercase for easier matching
    const lowerMessage = userMessage.toLowerCase();
    
    // Responses based on keywords
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
        return "Hello there! I'm LukGPT, your advanced AI assistant. How can I help you today? 🌟";
    } else if (lowerMessage.includes('how are you')) {
        return "I'm just a program, but I'm functioning perfectly! How can I assist you? ✨";
    } else if (lowerMessage.includes('thank')) {
        return "You're welcome! Is there anything else I can help with? 💫";
    } else if (lowerMessage.includes('name')) {
        return "I'm LukGPT, your advanced AI assistant! 🤖";
    } else if (lowerMessage.includes('help')) {
        return "I can help answer questions, provide information, or just chat with you. What would you like to know? 📚";
    } else if (lowerMessage.includes('bye') || lowerMessage.includes('goodbye')) {
        return "Goodbye! Feel free to come back if you have more questions. 👋";
    } else if (lowerMessage.includes('weather')) {
        return "I don't have real-time weather data, but I recommend checking a weather service for the most accurate information. ☀️🌧️";
    } else if (lowerMessage.includes('time')) {
        const now = new Date();
        return `The current time is ${now.toLocaleTimeString()}. ⏰`;
    } else if (lowerMessage.includes('joke')) {
        const jokes = [
            "Why don't scientists trust atoms? Because they make up everything! 😄",
            "What did one ocean say to the other ocean? Nothing, they just waved! 🌊",
            "Why did the scarecrow win an award? Because he was outstanding in his field! 🌾",
            "I'm reading a book about anti-gravity. It's impossible to put down! 📖"
        ];
        return jokes[Math.floor(Math.random() * jokes.length)];
    } else if (lowerMessage.includes('code') || lowerMessage.includes('javascript') || lowerMessage.includes('python')) {
        return "Here's an example of JavaScript code:<br><br>```javascript<br>function greet(name) {<br>  return `Hello, ${name}!`;<br>}<br><br>console.log(greet('LukGPT'));<br>```<br><br>This function takes a name parameter and returns a greeting string. The console.log statement calls the function with 'LukGPT' as the argument.";
    } else if (lowerMessage.includes('artificial intelligence') || lowerMessage.includes('ai') || lowerMessage.includes('machine learning') || lowerMessage.includes('deep learning')) {
        return "Artificial Intelligence (AI) refers to systems or machines that mimic human intelligence to perform tasks and can iteratively improve themselves based on the information they collect. AI encompasses several subfields including machine learning (where algorithms improve through experience), deep learning (neural networks with multiple layers), natural language processing, computer vision, and robotics. AI is used in various applications such as virtual assistants, recommendation systems, autonomous vehicles, and medical diagnosis. Modern AI systems are typically powered by techniques like neural networks and large language models that can understand and generate human-like text. 🤖🧠";
    } else {
        // Default responses
        const responses = [
            "That's an interesting point. Could you tell me more about that? 🤔",
            "I understand. Based on my knowledge, this is a complex topic that requires careful consideration. 📊",
            "Thanks for sharing that. I can provide some insights on this topic. 💡",
            "I've analyzed your query and here's what I found. The key aspects to consider are context and implications. 🔍",
            "Great question! This subject has been widely discussed. The consensus seems to be that a balanced approach works best. ⚖️",
            "I appreciate you asking. Based on current understanding, there are multiple perspectives to consider. 🌈",
            "That's a thoughtful inquiry. Research suggests that the most effective strategy involves several factors. 📈",
            "Excellent question! From my analysis, the core principles involved are fairly straightforward but require nuanced application. 🎯"
        ];
        return responses[Math.floor(Math.random() * responses.length)];
    }
}

// Initial focus on input and other initializations
document.addEventListener('DOMContentLoaded', async function() {
    createStars();
    initSpeechRecognition();
    
    // Small delay to ensure database is ready
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Load theme preference
    try {
        const savedTheme = await window.lukgptDB.getSetting('theme');
        if (savedTheme) {
            isDarkTheme = savedTheme === 'dark';
            if (!isDarkTheme) {
                // Apply light theme
                document.body.classList.add('light-theme');
                document.querySelector('.container').classList.add('light-theme');
                document.querySelector('header').classList.add('light-theme');
                document.querySelector('.chat-container').classList.add('light-theme');
                chatHistory.classList.add('light-theme');
                document.querySelector('.input-area').classList.add('light-theme');
                userInput.classList.add('light-theme');
                sendButton.classList.add('light-theme');
                
                // Update side drawer
                sideDrawer.classList.add('light-theme');
                document.querySelector('.drawer-header').classList.add('light-theme');
                
                const drawerSections = document.querySelectorAll('.drawer-section');
                drawerSections.forEach(section => {
                    section.classList.add('light-theme');
                });
                
                const drawerButtons = document.querySelectorAll('.drawer-button');
                drawerButtons.forEach(button => {
                    button.classList.add('light-theme');
                });
                
                const infoItems = document.querySelectorAll('.info-item');
                infoItems.forEach(item => {
                    item.classList.add('light-theme');
                });
                
                closeDrawer.classList.add('light-theme');
                menuButton.classList.add('light-theme');
            }
            
            // Set initial theme icon
            themeButton.innerHTML = isDarkTheme 
                ? '<i class="fas fa-moon"></i> <span>Dark Mode</span>' 
                : '<i class="fas fa-sun"></i> <span>Light Mode</span>';
        }
    } catch (error) {
        console.warn('Could not load theme preference:', error);
        // Set default theme icon
        themeButton.innerHTML = isDarkTheme 
            ? '<i class="fas fa-moon"></i> <span>Dark Mode</span>' 
            : '<i class="fas fa-sun"></i> <span>Light Mode</span>';
    }
    
    // Add entrance animations to existing elements
    animateEntrance();
    
    // Load chat history if available
    try {
        await loadChatHistory();
    } catch (error) {
        console.warn('Could not load chat history:', error);
    }
    
    // Don't auto-focus on mobile to prevent keyboard popping up
    if (!isMobile) {
        userInput.focus();
    }
    
    // Add welcome animation
    setTimeout(() => {
        scrollToBottom();
    }, 500);
    
    // Add floating animation to background elements
    const container = document.querySelector('.container');
    container.style.animation = 'floatContainer 4s ease-in-out infinite alternate';
});

// Add keypress sound effect (simulated)
userInput.addEventListener('keydown', function(e) {
    if (e.key.length === 1) {
        // Add visual feedback for typing
        this.style.boxShadow = '0 5px 20px rgba(102, 126, 234, 0.3)';
        setTimeout(() => {
            this.style.boxShadow = '0 5px 15px rgba(0, 0, 0, 0.1)';
        }, 100);
    }
});

// Add particle effect on send button click
sendButton.addEventListener('click', function() {
    // Create ripple effect
    const ripple = document.createElement('div');
    ripple.style.position = 'absolute';
    ripple.style.borderRadius = '50%';
    ripple.style.backgroundColor = 'rgba(102, 126, 234, 0.3)';
    ripple.style.transform = 'scale(0)';
    ripple.style.animation = 'ripple 0.6s linear';
    ripple.style.top = '50%';
    ripple.style.left = '50%';
    ripple.style.width = '0';
    ripple.style.height = '0';
    
    this.appendChild(ripple);
    
    // Remove ripple after animation
    setTimeout(() => {
        ripple.remove();
    }, 600);
    
    // Add button press effect
    this.style.transform = 'scale(0.95)';
    setTimeout(() => {
        this.style.transform = 'scale(1)';
    }, 100);
});