# Money Motivation Chrome Extension

A simple chrome extension that displays the money you're making in real time for motivation. 

I wanted to see how far I could get with vibe coding this project and experiment with AI's current capabilities (copilot + GPT-4.1). I'll be keeping a running list of mistakes that the AI makes that I have to correct:

- Added sidepanel API without include permissions in the manifest file
- Tried to use the sidepanel API without providing a windowID or tabID
- Hallucinated an incorrect method to retrieve the current window ID
- Unnecessarily added elements to the DOM with javascript instead of just putting them in HTML
