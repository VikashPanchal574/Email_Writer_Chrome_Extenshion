console.log("email writter");

function getEmailContent() {
    const selectors = ['.h7',
        '.a3s.ail',
        '.gmail_quote',
        '[role = "presentation"]'
    ];
    for (const selector of selectors) {
        const content = document.querySelector(selector);
        if (content) {
            return content.innerText.trim();
        }
        return null;
    }


}

// function typeLikeHuman(targetElement, text, speed = 50) {
//     let index = 0;

//     function typeChar() {
//         if (index < text.length) {
//             targetElement.innerText += text.charAt(index);
//             index++;
//             setTimeout(typeChar, speed);
//         }
//     }

//     typeChar();
// }


function findComposeToolbar() {
    const selectors = ['.btC', '.aDh', '[role = "toolbar"]', '.gU.Up'];
    for (const selector of selectors) {
        const toolbar = document.querySelector(selector);
        if (toolbar) {
            return toolbar;
        }
        return null;
    }

}
function createAIButton() {
    const button = document.createElement('div');
    button.className = 'T-I J-J5-Ji aoO v7 T-I-atl L3';
    button.style.marginRight = '8px';
    button.innerHTML = 'AI Reply';
    button.setAttribute('role', 'button');
    button.setAttribute('data-tooltip', 'Generate AI Reply');
    button.style.backgroundColor = '#1056b2ff';  // Gmail blue
    button.style.color = 'white';
    button.style.border = 'none';
    button.style.padding = '8px 16px';
    button.style.borderRadius = '24px';        // <-- rounded pill
    button.style.cursor = 'pointer';
    button.style.fontSize = '14px';
    button.style.fontWeight = '500';
    button.style.marginRight = '8px';

    // Hover effect
    button.addEventListener('mouseover', () => {
        button.style.backgroundColor = '#1669c1';
    });
    button.addEventListener('mouseout', () => {
        button.style.backgroundColor = '#1a73e8';
    });
    return button;

}
function injectButton() {
    const exisingButton = document.querySelector('.ai-reply-button');
    if (exisingButton) {
        console.log("ai button alredy exist");
        //exisingButton.remove();
        return;
    }
    const toolbar = findComposeToolbar();

    if (!toolbar) {
        console.log("toolbar not found");
        return;
    }
    console.log("toolbar found")
    const button = createAIButton();
    button.classList.add('ai-reply-button');
    button.addEventListener('click', async () => {
        try {
            button.innerHTML = 'Generating...';
            button.disabled = true;
            const emailContent = getEmailContent();
            const response = await fetch('http://localhost:8080/api/email/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    emailContent: emailContent,
                    tone: "professional"
                })
            });
            if (!response.ok) {
                throw new Error("Api failed");

            }
            const generateReply = await response.text();
            const composeBox = document.querySelector(
                '[role = "textbox"][g_editable = "true"]'
            );
            if (composeBox) {
                composeBox.focus();
                document.execCommand('insertText', false, generateReply);
               // composeBox.innerText = ""; // clear previous content
               // typeLikeHuman(composeBox, generateReply, 200); // 30ms per character
            }
        } catch (error) {
            console.error("Error generating reply:", error);
        } finally {
            button.innerHTML = 'AI Reply';
            button.disabled = false;
        }
    });
    toolbar.insertBefore(button, toolbar.firstChild);
}

const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
        const addedNodes = Array.from(mutation.addedNodes);
        const hasComposeElements = addedNodes.some(node =>
            node.nodeType === Node.ELEMENT_NODE &&
            (node.matches('.aDh', '.btC', '[role = "dialog"]') || node.querySelector('.aDh, .btC, [role = "dialog"]'))
        );
        if (hasComposeElements) {
            console.log("composed window detected");
            setTimeout(injectButton, 500);

        }

    }
});

observer.observe(document.body, {
    childList: true,
    subtree: true
});
