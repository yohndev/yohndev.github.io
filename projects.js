// Project copy checked against public Python source. See PROJECT_NOTES.md.
window.PORTFOLIO_PROJECTS = {
  "phantom": {
    "name": "PhantomSound",
    "icon": "▥",
    "description": "PhantomSound is a working Python prototype that controls Windows audio volume through webcam-based hand gestures. After opening your fingers to arm the control, pinch your thumb and index finger and move your hand vertically: upward raises the volume and downward lowers it. Releasing the pinch stops the adjustment.",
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
    "stage": "Working prototype · Windows gesture volume control",
    "why": "The project explores a simple alternative to a physical volume slider: using hand movement as an input. It is a focused way to learn real-time landmark tracking, coordinate mapping, and how Python can communicate with Windows audio controls.",
    "how": [
      "The entry point creates a Pycaw audio controller, passes it into the vision engine, and starts the OpenCV camera loop. Each mirrored frame is converted to RGB for MediaPipe to track one hand. NumPy measures the thumb–index gap relative to palm size, helping the pinch thresholds account for hand size in the image.",
      "Separate pinch and release thresholds keep the interaction stable. The controller records the current system volume and finger height when a pinch begins, then applies relative vertical movement through the Windows audio endpoint. Volume is clamped between 0% and 100%. Losing hand tracking stops adjustment and requires an open-hand release before another pinch; Esc exits and releases camera resources."
    ],
    "features": [
      "Pinch-and-drag volume control relative to the current system volume.",
      "Move upward to increase volume and downward to decrease it; release to stop.",
      "Palm-relative pinch detection with separate engage and release thresholds.",
      "Tracking-loss reset and release-before-rearm behavior to avoid unintended adjustments.",
      "Mirrored camera debug view with thumb/index markers; press Esc to quit."
    ],
    "summary": "A working Python prototype for Windows volume control using webcam hand gestures. Pinch your thumb and index finger, move your hand up or down to adjust volume, then release to stop."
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
    ],
    "demo": {
      "src": "assets/hand-lens-demo.webm",
      "poster": "assets/hand-lens-demo-poster.jpg",
      "label": "Hand Lens — recorded demo · 16 seconds"
    }
  }
};
