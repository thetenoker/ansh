document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. Hamburger Menu Logic ---
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close menu when a link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });


    // --- 2. Scroll Reveal Animations ---
    const reveals = document.querySelectorAll('.reveal');

    const revealOnScroll = () => {
        const windowHeight = window.innerHeight;
        const elementVisible = 100;

        reveals.forEach(reveal => {
            const elementTop = reveal.getBoundingClientRect().top;
            if (elementTop < windowHeight - elementVisible) {
                reveal.classList.add('active');
            }
        });
    };

    window.addEventListener('scroll', revealOnScroll);
    // Trigger once on load
    revealOnScroll();


    // --- 3. Header Scroll Effect ---
    const header = document.getElementById('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.style.boxShadow = '0 4px 20px rgba(0,0,0,0.05)';
            header.style.padding = '0.5rem 5%';
        } else {
            header.style.boxShadow = 'none';
            header.style.padding = '1rem 5%';
        }
    });


    // --- 4. FAQ Accordion Interaction ---
    const faqs = document.querySelectorAll('.faq-question');
    faqs.forEach(faq => {
        faq.addEventListener('click', () => {
            // Close other open FAQs
            faqs.forEach(otherFaq => {
                if (otherFaq !== faq && otherFaq.classList.contains('active')) {
                    otherFaq.classList.remove('active');
                    otherFaq.nextElementSibling.style.maxHeight = null;
                    otherFaq.nextElementSibling.style.padding = '0 1.5rem';
                }
            });

            // Toggle current FAQ
            faq.classList.toggle('active');
            const answer = faq.nextElementSibling;
            if (faq.classList.contains('active')) {
                answer.style.maxHeight = answer.scrollHeight + 40 + "px"; // 40 is for padding
                answer.style.padding = '1rem 1.5rem 1.5rem 1.5rem';
            } else {
                answer.style.maxHeight = null;
                answer.style.padding = '0 1.5rem';
            }
        });
    });

    // --- 5. Form Submission (Microinteraction) ---
    const contactForm = document.getElementById('contactForm');
    const submitBtn = contactForm.querySelector('button[type="submit"]');

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Microinteraction state change
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Sending...';
        submitBtn.style.opacity = '0.7';

        // Simulate network request
        setTimeout(() => {
            submitBtn.textContent = 'Message Sent ✓';
            submitBtn.style.background = '#10b981'; // Success Green
            submitBtn.style.color = 'white';
            submitBtn.style.opacity = '1';
            submitBtn.style.pointerEvents = 'none';
            
            contactForm.reset();

            // Reset button after 3 seconds
            setTimeout(() => {
                submitBtn.textContent = originalText;
                submitBtn.style.background = '';
                submitBtn.style.pointerEvents = 'auto';
            }, 3000);
            
        }, 1500);
    });

    // --- 6. AI Chatbot Logic (Connected to OpenAI API) ---
    
    // ⚠️ PASTE YOUR OPENAI API KEY HERE
    const OPENAI_API_KEY = 'Hi'; 

    const chatToggle = document.getElementById('chatToggle');
    const chatWindow = document.getElementById('chatWindow');
    const closeChat = document.getElementById('closeChat');
    const chatInput = document.getElementById('chatInput');
    const sendMessageBtn = document.getElementById('sendMessage');
    const chatMessages = document.getElementById('chatMessages');

    // System Prompt & Conversation History
    let conversationHistory = [
        { 
            role: "system", 
            content: "You are Penogrek AI, an intelligent, professional, and encouraging mentor for the premium educational platform 'Penogrek', which is owned by Ansh Kumar Singh. Keep your answers concise, formatting clean, and always be helpful regarding courses, learning, and success." 
        }
    ];

    // Toggle chat window
    chatToggle.addEventListener('click', () => {
        chatWindow.classList.add('active');
        chatToggle.style.animation = 'none';
    });

    closeChat.addEventListener('click', () => {
        chatWindow.classList.remove('active');
        setTimeout(() => { chatToggle.style.animation = 'floatChat 3s ease-in-out infinite'; }, 400);
    });

    // Handle sending messages to OpenAI
    const handleMessageSend = async () => {
        const messageText = chatInput.value.trim();
        if (messageText === '') return;

        // 1. Add User Message to UI & History
        appendMessage(messageText, 'user-message');
        conversationHistory.push({ role: "user", content: messageText });
        chatInput.value = '';

        // 2. Show Typing Indicator
        const typingIndicator = document.createElement('div');
        typingIndicator.classList.add('typing-indicator');
        typingIndicator.innerHTML = '<div class="dot"></div><div class="dot"></div><div class="dot"></div>';
        chatMessages.appendChild(typingIndicator);
        scrollToBottom();

        // 3. Call OpenAI API
        try {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${OPENAI_API_KEY}`
                },
                body: JSON.stringify({
                    model: "gpt-3.5-turbo", 
                    messages: conversationHistory,
                    temperature: 0.7,
                    max_tokens: 150 
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            const aiReply = data.choices[0].message.content;

            // Remove typing indicator
            chatMessages.removeChild(typingIndicator);

            // 4. Add AI response to UI & History
            appendMessage(aiReply, 'ai-message');
            conversationHistory.push({ role: "assistant", content: aiReply });

        } catch (error) {
            console.error("OpenAI API Error:", error);
            chatMessages.removeChild(typingIndicator);
            
            // Error handling UI
            if (OPENAI_API_KEY === 'YOUR_OPENAI_API_KEY_HERE') {
                appendMessage("⚠️ Error: Please insert your actual OpenAI API Key in the script.js file.", 'ai-message');
            } else {
                appendMessage("I'm sorry, I am having trouble connecting to my servers right now. Please try again later.", 'ai-message');
            }
        }
    };

    // Helper to append message to DOM
    const appendMessage = (text, className) => {
        const msgDiv = document.createElement('div');
        msgDiv.classList.add('message', className);
        msgDiv.innerText = text; 
        chatMessages.appendChild(msgDiv);
        scrollToBottom();
    };

    // Helper to keep scroll at bottom
    const scrollToBottom = () => {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    };

    // Event Listeners for send actions
    sendMessageBtn.addEventListener('click', handleMessageSend);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleMessageSend();
        }
    });

});
