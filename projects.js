// Project copy checked against the public READMEs and Python source. See PROJECT_NOTES.md.
window.PORTFOLIO_PROJECTS = {
  "phantom": {
    "name": "PhantomSound",
    "icon": "▥",
    "description": "PhantomSound is an early Python prototype for controlling Windows audio volume through webcam-based hand gestures. Its vision module tracks one hand and measures the thumb–index finger distance and index-finger height; a separate controller maps vertical position to system volume.",
    "tags": [
      "Python",
      "OpenCV",
      "MediaPipe",
      "NumPy",
      "Pycaw"
    ],
    "url": "https://github.com/yohndev/PhantomSound",
    "image": "assets/phantom-preview.webp",
    "imageAlt": "A realistic hand performing a pinch gesture with computer vision landmarks",
    "previewLabel": "Concept preview",
    "stage": "Early prototype · Integration in progress",
    "why": "The project explores a simple alternative to a physical volume slider: using hand movement as an input. It is a focused way to learn real-time landmark tracking, coordinate mapping, and how Python can communicate with Windows audio controls.",
    "how": [
      "OpenCV reads and mirrors the camera feed, and MediaPipe detects hand landmarks. NumPy calculates finger distance and maps normalized vertical coordinates to a volume value between zero and one.",
      "Pycaw and the Windows audio endpoint interface apply the volume level. The vision engine and audio controller are separate classes. Their entry-point and callback wiring are still in progress, so the repository represents a prototype rather than a finished application."
    ],
    "features": [
      "Single-hand webcam tracking.",
      "Thumb–index distance and index-finger position measurements.",
      "Inverted vertical mapping: higher hand positions correspond to higher volume.",
      "Clamped volume values to stay within the valid system range."
    ]
  },
  "rima": {
    "name": "RIMA",
    "icon": "▣",
    "description": "RIMA (Real-time Integrated Modular Assistant) is a personal Python desktop assistant that brings together hand gestures, voice commands, and local AI conversations. It can move and hold the mouse, adjust Windows volume, launch applications, and take screenshots through different input modes.",
    "tags": [
      "Python",
      "OpenCV",
      "MediaPipe",
      "NumPy",
      "PyAutoGUI",
      "faster-whisper",
      "Ollama",
      "Rich",
      "Pycaw"
    ],
    "url": "https://github.com/yohndev/RIMA",
    "image": "assets/rima-preview.webp",
    "imageAlt": "RIMA desktop assistant interface with voice monitoring, activity log and AI chat",
    "previewLabel": "Application screenshot",
    "stage": "Personal experiment · Computer vision and local AI",
    "why": "I’m building RIMA to learn how computer vision, speech recognition, and AI can work together in one application. The goal is to make everyday PC interactions possible without always reaching for a keyboard or mouse, including when my hands are occupied.",
    "how": [
      "OpenCV captures the webcam feed, while MediaPipe Hand Landmarker finds the hand landmarks. NumPy maps finger coordinates to the screen, and smoothing reduces cursor jitter before PyAutoGUI sends mouse actions.",
      "SpeechRecognition captures microphone audio and faster-whisper transcribes it. A background listener passes mode changes to the vision loop through a queue. Pycaw handles Windows volume, Ollama runs Llama 3.2 for local conversations, and Rich displays status, command history, and chat in the terminal."
    ],
    "features": [
      "Smoothed cursor movement and gesture-based mouse hold/release.",
      "Pinch-and-drag volume adjustment with voice-controlled mode switching.",
      "Voice commands for opening apps and taking screenshots.",
      "Local AI conversations with a short follow-up conversation window.",
      "Live terminal dashboard for voice, command, and chat history."
    ]
  },
  "handlens": {
    "name": "Hand Lens",
    "icon": "⌕",
    "description": "Hand Lens is a gesture-controlled webcam filter. The thumbs and index fingers of both hands define a four-corner window, and image effects are applied only inside that area while the rest of the camera feed stays unchanged.",
    "tags": [
      "Python",
      "OpenCV",
      "MediaPipe",
      "NumPy"
    ],
    "url": "https://github.com/yohndev/hand-lens",
    "image": "assets/hand-lens-preview.webp",
    "imageAlt": "Hand Lens webcam demonstration with a pixelated face inside a hand-controlled effect window",
    "previewLabel": "Application screenshot",
    "stage": "Tutorial-based learning project · Interactive image processing",
    "why": "I built Hand Lens through a project-based learning tutorial to practice computer vision and image processing. It turns those concepts into a visible interaction: moving my hands reshapes the effect window, and a pinch gesture changes the filter.",
    "how": [
      "Python and OpenCV handle the mirrored webcam feed. MediaPipe Hand Landmarker tracks both hands in video mode, and NumPy converts the fingertip coordinates into the corners of a polygon.",
      "OpenCV fills a polygon mask, creates an inverted, grayscale, or Gaussian-blurred copy of the frame, and copies the result only into the selected region. A small gesture-state system unlocks the window and cycles effects when a new pinch is detected."
    ],
    "features": [
      "Pinch both hands to unlock the effect window.",
      "Move your hands and spread your fingers to reshape the selected area.",
      "Release and pinch again to cycle Invert, Grayscale, and Blur.",
      "Lower either hand to reset the window; press Q to quit."
    ]
  }
};
