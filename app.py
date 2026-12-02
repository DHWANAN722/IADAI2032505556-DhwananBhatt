"""Digital GreenWall: Streamlit Community Cloud entry point.

The prototype is a self-contained HTML/CSS/JS app (index.html, styles.css,
app.js). Streamlit serves it by inlining all three files into a single
document and rendering it with ``streamlit.components.v1.html`` so every
transition, animation and localStorage feature behaves exactly as it does on
GitHub Pages.

Author: Dhwanan Bhatt (2505556) · CRS Artificial Intelligence ·
Critical and Creative Thinking Summative · Scenario 1 (GreenBloom Tech).
"""

from pathlib import Path

import streamlit as st
import streamlit.components.v1 as components

DIR = Path(__file__).resolve().parent
PAGES_URL = "https://dhwanan722.github.io/IADAI2032505556-DhwananBhatt/"

st.set_page_config(
    page_title="Digital GreenWall · Gamified Eco-Companion",
    page_icon="🌿",
    layout="wide",
    initial_sidebar_state="collapsed",
)

# Hide Streamlit chrome so the prototype fills the page.
st.markdown(
    """
    <style>
      #MainMenu, header, footer {visibility: hidden;}
      [data-testid="stHeader"], [data-testid="stToolbar"],
      [data-testid="stDecoration"], [data-testid="stStatusWidget"] {display: none !important;}
      .block-container {padding: 0 !important; margin: 0 !important; max-width: 100% !important;}
      div[data-testid="stAppViewContainer"] {padding: 0 !important; background: #EAF4E6;}
      div[data-testid="stVerticalBlock"] {gap: 0 !important;}
      iframe {border: none !important; display: block;}
      .stApp {background: #EAF4E6;}
      .gw-note {font: 600 13px/1.4 system-ui, sans-serif; color: #1E6B4E; text-align: center; padding: 8px 12px;}
      .gw-note a {color: #2A6FA8;}
    </style>
    """,
    unsafe_allow_html=True,
)


def _inline_app_html() -> str:
    """Read the static app and inline CSS + JS so Streamlit serves one document."""
    html = (DIR / "index.html").read_text(encoding="utf-8")
    css = (DIR / "styles.css").read_text(encoding="utf-8")
    js = (DIR / "app.js").read_text(encoding="utf-8").replace("</script>", "<\\/script>")
    html = html.replace('<link rel="stylesheet" href="styles.css" />', "<style>\n" + css + "\n</style>")
    html = html.replace('<script src="app.js"></script>', "<script>\n" + js + "\n</script>")
    # Mark the document as embedded so layout positions adapt to the iframe.
    html = html.replace("<body>", '<body class="embedded">', 1)
    return html


components.html(_inline_app_html(), height=930, scrolling=False)

st.markdown(
    f'<div class="gw-note">Streamlit embeds apps in a sandboxed frame, so the AR viewer may fall back to its '
    f'illustrated scene. For the live-camera AR view, open the '
    f'<a href="{PAGES_URL}" target="_blank" rel="noopener">full-screen version</a>.</div>',
    unsafe_allow_html=True,
)
