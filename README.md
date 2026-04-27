# ChatGPT Context Follow-Up

A lightweight browser extension that lets you highlight text in a previous ChatGPT response and ask follow-up questions in a floating side-panel. It perfectly mirrors the AI's response next to your selected text—eliminating the need to scroll up and down. 

Operates 100% locally via DOM manipulation.

![Demo GIF](demo.gif)

## Features
* **Contextual Anchoring:** View the original text and the new generated answer side-by-side.
* **Scroll Lock:** Prevents ChatGPT's default auto-scrolling behavior during response generation.
* **Privacy First:** All scripts run entirely within your browser. No data is collected or transmitted.

---

## How to Install (Developer Mode)

Since this extension is not on the Chrome Web Store, you will need to install it manually. It takes less than a minute.

1. Download the `chatgpt-context-follow-up.zip` file from the [Releases page](insert_your_github_releases_link_here).
2. Extract the `.zip` file into a dedicated folder on your computer. 
   *(Linux users can simply run `unzip chatgpt-context-follow-up.zip -d chatgpt-extension` in the terminal).*
3. Open your Chromium-based browser (Chrome, Edge, Brave) and navigate to `chrome://extensions/`.
4. Toggle on **Developer mode** in the top right corner.
5. Click **Load unpacked** in the top left.
6. Select the folder you extracted in Step 2.
7. Open `chatgpt.com`, refresh the page, and highlight some text to test it!

---

## Usage

1. Open any chat on `chatgpt.com`.
2. Highlight a specific portion of text from any previous message.
3. A floating UI will appear next to your cursor.
4. Type your follow-up question into the floating input box and click **Send**.
5. The AI's response will stream directly into the floating UI in real-time. Click the close icon to reset.

---

## Troubleshooting

* **"Disable developer mode extensions" Pop-up:** Chrome occasionally shows a warning reminding you that you are running unpacked extensions. This is standard behavior for manually installed scripts. You can safely click "Cancel" or ignore it.
* **The Extension Stopped Working:** OpenAI frequently updates the CSS classes and DOM structure of `chatgpt.com`. If the extension suddenly fails to trigger or mirror text, check the [Releases page](insert_your_github_releases_link_here) for a patched version, or open an Issue.
* **Page Freezing:** Ensure you are not highlighting text that includes complex interactive elements (like massive code blocks with copy buttons) which might interfere with the cloning logic. 

---

## License

Distributed under the MIT License.